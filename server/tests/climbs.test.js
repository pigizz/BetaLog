// Wrapped so tests can swap in a fake Supabase client
jest.mock('@supabase/supabase-js', () => ({ createClient: jest.fn() }));

const supabase = require('@supabase/supabase-js');
const request = require('supertest');
const app = require('../src/app');
const { validateClimb } = require('../src/routes/climbs');

const USER = '11111111-1111-1111-1111-111111111111';

describe('validateClimb', () => {
  test('accepts a valid climb', () => {
    expect(validateClimb({ grade: 'V4', style: 'overhang', attempts: 3, sent: true }, USER)).toEqual([]);
  });

  test('rejects an unknown grade', () => {
    expect(validateClimb({ grade: 'V20' }, USER)).toContain('Grade must be between V0 and V17');
  });

  test('rejects an unknown style', () => {
    expect(validateClimb({ grade: 'V2', style: 'chimney' }, USER)[0]).toMatch(/Style must be one of/);
  });

  test('rejects zero attempts', () => {
    expect(validateClimb({ grade: 'V2', attempts: 0 }, USER)).toContain('Attempts must be a whole number of at least 1');
  });

  test('accepts a video in the user\'s own folder', () => {
    expect(validateClimb({ grade: 'V2', video_path: `${USER}/clip.mp4` }, USER)).toEqual([]);
  });

  test('rejects a video in someone else\'s folder', () => {
    expect(validateClimb({ grade: 'V2', video_path: 'other-user/clip.mp4' }, USER)).toContain('Video must be uploaded to your own folder');
  });
});

describe('GET /api/climbs', () => {
  // Stands in for Supabase: answers each query with the next page in the list
  function mockPages(pages) {
    const query = { range: jest.fn() };
    query.select = query.order = () => query;
    pages.forEach((page) => query.range.mockResolvedValueOnce(page));
    jest.spyOn(supabase, 'createClient').mockReturnValue({
      auth: { getUser: async () => ({ data: { user: { id: USER } }, error: null }) },
      from: () => query,
    });
    return query;
  }
  const climb = (id, session_date) => ({ id, sessions: { session_date } });
  const getClimbs = () => request(app).get('/api/climbs').set('Authorization', 'Bearer token');

  afterEach(() => jest.restoreAllMocks());

  test('returns climbs from every page, newest session first', async () => {
    const query = mockPages([
      { data: [climb('a', '2026-01-05'), climb('b', '2026-03-01')] },
      { data: [climb('c', '2026-02-10')] },
      { data: [] },
    ]);
    const res = await getClimbs();
    expect(res.status).toBe(200);
    expect(res.body.map((c) => c.id)).toEqual(['b', 'c', 'a']);
    expect(query.range.mock.calls.map(([from]) => from)).toEqual([0, 2, 3]);
  });

  test('returns 500 when the database query fails', async () => {
    mockPages([{ data: null, error: { message: 'db down' } }]);
    const res = await getClimbs();
    expect(res.status).toBe(500);
    expect(res.body.error).toBe('db down');
  });
});

describe('Climbs API auth', () => {
  test('GET /api/climbs without a token returns 401', async () => {
    const res = await request(app).get('/api/climbs');
    expect(res.status).toBe(401);
  });

  test('GET /api/sessions/:id/climbs without a token returns 401', async () => {
    const res = await request(app).get('/api/sessions/abc/climbs');
    expect(res.status).toBe(401);
  });

  test('DELETE /api/climbs/:id without a token returns 401', async () => {
    const res = await request(app).delete('/api/climbs/abc');
    expect(res.status).toBe(401);
  });
});
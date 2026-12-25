// Makes the puzzles of Uitparkeren (Wiebel drives out of a full car park). Usage:
//   g++ -O3 -march=native -std=c++17 -o /tmp/mp tools/make_parkeren.cpp
//   for n in 4 5 6 7; do /tmp/mp $n 540 > /tmp/p$n & done; wait          (nine minutes)
//   (/tmp/mp begin; cat /tmp/p4 /tmp/p5 /tmp/p6 /tmp/p7; echo '};') > src/parkeerplaatsen.js
//
// Wiebel's car (W) is two squares long and leaves on the right. One move is one vehicle sliding as far as you like.
// Every move can be reversed, so all positions that can be reached from a car park form one group. We walk through the
// whole group and measure the distance of every position to the nearest one where Wiebel is at the exit. The number of
// moves is therefore proven to be the smallest possible. tests/parking.py solves everything again with other code.
#include <algorithm>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <ctime>
#include <map>
#include <random>
#include <set>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;
typedef uint64_t u64;
static mt19937_64 rng;
static int rnd(int n) { return int(rng() % n); }

struct Car { int8_t dir, lane, len, off; };                 // dir 0 = horizontal; piece 0 is Wiebel
struct Lot { int n; u64 fixed; vector<Car> c; };
static int cell(const Lot &b, const Car &c, int off) { return c.dir ? off * b.n + c.lane : c.lane * b.n + off; }
static u64 body(const Lot &b, const Car &c, int off) { u64 m = 0; for (int i = 0; i < c.len; i++) m |= 1ULL << cell(b, c, off + i); return m; }
static u64 key(const vector<Car> &c) { u64 k = 0; for (auto &q : c) k = k << 3 | q.off; return k; }

static const size_t MOST = 24000;                            // larger groups would make the tip slow on an old tablet
struct Result { vector<u64> state; vector<int> dist, next; };
static bool explore(const Lot &b, Result &r) {
    int m = b.c.size(); unordered_map<u64, int> at; at.reserve(4096); r = {};
    vector<vector<int>> to; u64 s0 = key(b.c); at[s0] = 0; r.state.push_back(s0);
    vector<u64> bd(m * 8); for (int i = 0; i < m; i++) for (int o = 0; o + b.c[i].len <= b.n; o++) bd[i * 8 + o] = body(b, b.c[i], o);
    for (size_t h = 0; h < r.state.size(); h++) {
        u64 s = r.state[h], full = b.fixed; int off[21]; for (int i = m - 1, k = 0; i >= 0; i--, k += 3) { off[i] = s >> k & 7; full |= bd[i * 8 + off[i]]; }
        to.emplace_back();
        for (int i = 0; i < m; i++) { u64 rest = full & ~bd[i * 8 + off[i]]; int sh = (m - 1 - i) * 3;
            for (int q = -1; q < 2; q += 2) for (int p = off[i] + q; p >= 0 && p + b.c[i].len <= b.n && !(bd[i * 8 + p] & rest); p += q) {
                u64 t = (s & ~(7ULL << sh)) | u64(p) << sh; auto f = at.emplace(t, int(r.state.size())); if (f.second) { if (r.state.size() >= MOST) return false; r.state.push_back(t); } to[h].push_back(f.first->second); } }
    }
    size_t N = r.state.size(); r.dist.assign(N, -1); r.next.assign(N, -1); vector<int> q; int sh = (m - 1) * 3;
    for (size_t i = 0; i < N; i++) if (int(r.state[i] >> sh & 7) == b.n - 2) { r.dist[i] = 0; q.push_back(i); }
    for (size_t h = 0; h < q.size(); h++) for (int t : to[q[h]]) if (r.dist[t] < 0) { r.dist[t] = r.dist[q[h]] + 1; r.next[t] = q[h]; q.push_back(t); }
    return !q.empty();
}
static string layout(const Lot &b) {                         // the same car park, also upside down
    string best; for (int f = 0; f < 2; f++) { vector<string> v; int n = b.n;
        for (auto &c : b.c) v.push_back(string() + char('0' + c.dir) + char('0' + (f && !c.dir ? n - 1 - c.lane : c.lane)) + char('0' + c.len));
        sort(v.begin(), v.end()); string s; for (auto &q : v) s += q + ' '; for (int i = 0; i < n * n; i++) if (b.fixed >> (f ? (n - 1 - i / n) * n + i % n : i) & 1) s += 'm' + to_string(i); if (!f || s < best) best = s; }
    return best;
}
static string draw(const Lot &b, u64 s) {
    string t(b.n * b.n, '.'); int m = b.c.size(); for (int i = 0; i < b.n * b.n; i++) if (b.fixed >> i & 1) t[i] = 'm';
    // names in reading order, so the text shows nothing about the solution
    vector<int> name(m, -1); int k = 0; vector<int> who(b.n * b.n, -1); for (int i = 0; i < m; i++) for (int j = 0; j < b.c[i].len; j++) who[cell(b, b.c[i], (s >> (m - 1 - i) * 3 & 7) + j)] = i;
    for (int i = 0; i < b.n * b.n; i++) if (who[i] == 0) t[i] = 'W'; else if (who[i] > 0) { int &q = name[who[i]]; if (q < 0) q = k++; t[i] = 'A' + q; }
    return t;
}
static bool add(Lot &b, int dir, int lane, int len, int off) { Car c{int8_t(dir), int8_t(lane), int8_t(len), int8_t(off)}; u64 full = b.fixed; for (auto &q : b.c) full |= body(b, q, q.off); if (off < 0 || off + len > b.n || body(b, c, off) & full) return false; b.c.push_back(c); return true; }
static int many(int n) { return n == 4 ? 3 + rnd(4) : n == 5 ? 4 + rnd(6) : n == 6 ? 8 + rnd(6) : 12 + rnd(6); }
static void fill(Lot &b, int want) {
    for (int t = 0; t < 120 && int(b.c.size()) < want; t++) { int dir = rnd(20) < 11, lane = rnd(b.n), len = rnd(100) < (b.n == 4 ? 15 : b.n == 7 ? 45 : 33) ? 3 : 2; if (!dir && lane == b.c[0].lane) continue; add(b, dir, lane, len, rnd(b.n - len + 1)); }
}
static Lot fresh(int n) { Lot b{n, 0, {}}; add(b, 0, rnd(n), 2, rnd(max(1, n - 3))); int f = rnd(100); int k = f < 62 ? 0 : f < 88 ? 1 : 2; while (k--) { int c = rnd(n * n); if (c / n != b.c[0].lane) b.fixed |= 1ULL << c; } Lot q{n, b.fixed, b.c}; fill(q, many(n)); return q; }
static Lot change(Lot b) { int k = 1 + rnd(2); while (k-- && b.c.size() > 2) b.c.erase(b.c.begin() + 1 + rnd(b.c.size() - 1)); fill(b, b.c.size() + 1 + rnd(3)); if (b.c.size() > 17) b.c.resize(17); return b; }

// The cars of a car park without the fixed things: two puzzles with (almost) the same cars feel the same to a child
static vector<string> cars(const Lot &b, bool flip) { vector<string> v; for (auto &c : b.c) v.push_back(string() + char('0' + c.dir) + char('0' + (flip && !c.dir ? b.n - 1 - c.lane : c.lane)) + char('0' + c.len)); sort(v.begin(), v.end()); return v; }
static int differ(const vector<string> &x, const vector<string> &y) { vector<string> z; set_symmetric_difference(x.begin(), x.end(), y.begin(), y.end(), back_inserter(z)); return z.size(); }
struct Puzzle { string t; int min; double score; vector<string> a, b; };
static bool alike(const Puzzle &x, const Puzzle &y, int n) { return min(differ(x.a, y.a), differ(x.a, y.b)) < (n == 4 ? 1 : n == 5 ? 2 : 4); }
int main(int a, char **v) {
    if (a > 1 && !strcmp(v[1], "begin")) { puts("// Puzzels van Uitparkeren, gemaakt door tools/make_parkeren.cpp: [parkeerplaats, kleinste aantal zetten].\n// W de auto van Wiebel, A-Q andere auto's, m iets wat vaststaat. De uitgang is rechts. Van makkelijk naar moeilijk.\nconst PARKEER = {"); return 0; }
    int n = atoi(v[1]), sec = atoi(v[2]); rng.seed(20261225 + n); time_t end = time(0) + sec;
    map<int, vector<Puzzle>> pot; set<string> seen; vector<pair<int, Lot>> top; long tried = 0;
    while (time(0) < end) {
        tried++; Lot b = top.size() > 20 && rnd(100) < 60 ? change(top[rnd(top.size())].second) : fresh(n); if (b.c.size() < 3) continue;
        string lay = layout(b); if (seen.size() < 6000000 && !seen.insert(lay).second) continue;
        Result r; if (!explore(b, r)) continue; int m = b.c.size(), far = *max_element(r.dist.begin(), r.dist.end()); if (far < 2) continue;
        if (n == 6 && far > 45) continue;                       // stay away from the famous hardest puzzles, which others found
        { size_t w = top.size() < 400 ? top.size() : min_element(top.begin(), top.end(), [](auto &x, auto &y) { return x.first < y.first; }) - top.begin(); if (w == top.size()) top.push_back({far, b}); else if (far > top[w].first || rnd(400) == 0) top[w] = {far, b}; }
        // the hardest position, and one at any other distance: the one with the best score stays
        for (int k = 0; k < 2; k++) { int d = k ? 2 + rnd(far - 1) : far; vector<int> c; for (size_t i = 0; i < r.dist.size(); i++) if (r.dist[i] == d) c.push_back(i); if (c.empty()) continue; int s = c[rnd(c.size())];
            set<int> moved; int wm = 0; for (int x = s; r.next[x] >= 0; x = r.next[x]) { u64 e = r.state[x] ^ r.state[r.next[x]]; for (int i = 0; i < m; i++) if (e >> (m - 1 - i) * 3 & 7) { moved.insert(i); wm += !i; } }
            int len = 0; for (auto &q : b.c) len += q.len; double full = double(len) / (n * n); int idle = m - moved.size();
            if (idle > (n > 5 && d < 10 ? m * 2 / 3 : m / 3 + (d < 6)) || full < .42 || full > (n == 7 ? .86 : .8)) continue;
            double score = moved.size() * 1.0 - idle * 1.6 + full * 4 + min(wm, 4) * .4 + (rng() % 1000) / 700.0 + (b.fixed ? .5 : 0); string t = draw(b, r.state[s]); if (int(r.state[s] >> (m - 1) * 3 & 7) > n - 3) continue;
            auto &p = pot[d]; Puzzle z{t, d, score, cars(b, false), cars(b, true)}; bool al = false; for (size_t q = 0; q < p.size(); q++) if (alike(p[q], z, n)) { if (p[q].score >= score) { al = true; break; } p.erase(p.begin() + q--); } if (al) continue; p.push_back(z); sort(p.begin(), p.end(), [](auto &x, auto &y) { return x.score > y.score; }); if (p.size() > 40) p.pop_back(); break; }
    }
    fprintf(stderr, "%d: %ld tried;", n, tried); for (auto &q : pot) fprintf(stderr, " %d:%zu", q.first, q.second.size()); fputc('\n', stderr);
    // sixty puzzles, spread evenly over the numbers of moves: phases of twelve
    const int WANT = 60, hi = min(pot.rbegin()->first, n == 6 ? 40 : 50), lo = max(pot.begin()->first, n == 7 ? 5 : n == 6 ? 4 : 2); vector<Puzzle> uit; int got = 0;            // more than 50 is no fun
    for (int i = 0; i < WANT; i++) { double x = double(i) / (WANT - 1); int g = int(lo + (hi - lo) * (n < 6 ? x : x * (.65 + .35 * x)) + .5); bool ok = false;
        for (int k = 0; k <= hi && !ok; k++) for (int s : {g - k, g + k}) { if (ok || s < lo || s > hi || !pot.count(s)) continue; auto &p = pot[s]; for (size_t q = 0; q < p.size() && !ok; q++) { bool al = false; for (auto &u : uit) if (alike(u, p[q], n)) al = true; if (!al) { uit.push_back(p[q]); ok = true; got++; } p.erase(p.begin() + q--); } } }
    stable_sort(uit.begin(), uit.end(), [](auto &x, auto &y) { return x.min < y.min; });
    printf("  %d: [", n); for (size_t i = 0; i < uit.size(); i++) printf("%s['%s', %d]", i ? ", " : "", uit[i].t.c_str(), uit[i].min); puts("],");
    fprintf(stderr, "%d: %d puzzles, up to %d moves\n", n, got, hi);
}

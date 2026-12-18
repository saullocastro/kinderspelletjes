// Makes the puzzles of Gazellesprong. Usage:
//   g++ -O3 -march=native -std=c++17 -o /tmp/mg tools/make_gazellen.cpp
//   for n in 5 6 7; do /tmp/mg $n > /tmp/g$n & done; wait          (about ten minutes)
//   (/tmp/mg begin; cat /tmp/g5 /tmp/g6 /tmp/g7; echo '};') > src/gazellen.js
//
// Every move can be reversed, so all positions that can be reached from a board form one group.
// We walk through the whole group, measure the distance of every position to the nearest solution,
// and take starting positions from it. The distance is therefore proven to be the minimum number of moves.
//
// A lion moves one square per move, as in the original game: sliding three squares counts as three moves.
// To count the moves of the puzzles that are already in the app again (since 3.7):
//   g++ -O3 -march=native -std=c++17 -o /tmp/mg tools/make_gazellen.cpp
//   python3 tools/tel_gazellen.py /tmp/mg
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <map>
#include <random>
#include <set>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;
typedef uint64_t u64;
static mt19937_64 rng(20261217);
static bool STAP = true;                     // false: a slide of any length is one move (before 3.7)
static int rnd(int n) { return int(rng() % n); }

struct Board {
    int n, g, l;
    u64 water, mound;
    array<int, 4> lane, dir;                 // lion: fixed row or column, dir 0 = horizontal
};
struct State { array<int8_t, 6> z; array<int8_t, 4> p; };   // gazelles (sorted) and lion offsets
static u64 key(const Board &b, const State &s) { u64 k = 0; for (int i = 0; i < b.g; i++) k = k << 6 | s.z[i]; for (int i = 0; i < b.l; i++) k = k << 3 | s.p[i]; return k; }
static int cell(const Board &b, int i, int off) { return b.dir[i] ? off * b.n + b.lane[i] : b.lane[i] * b.n + off; }
static u64 lion(const Board &b, int i, int off) { return 1ULL << cell(b, i, off) | 1ULL << cell(b, i, off + 1); }
static u64 occupied(const Board &b, const State &s) { u64 o = b.mound; for (int i = 0; i < b.g; i++) o |= 1ULL << s.z[i]; for (int i = 0; i < b.l; i++) o |= lion(b, i, s.p[i]); return o; }
static bool solved(const Board &b, const State &s) { for (int i = 0; i < b.g; i++) if (!(b.water >> s.z[i] & 1)) return false; return true; }
template <class F> static void moves(const Board &b, const State &s, bool lions, F f) {
    u64 o = occupied(b, s);
    static const int dx[] = {1, -1, 0, 0}, dy[] = {0, 0, 1, -1};
    for (int i = 0; i < b.g; i++) for (int d = 0; d < 4; d++) {
        int x = s.z[i] % b.n + dx[d], y = s.z[i] / b.n + dy[d], k = 0;
        while (x >= 0 && y >= 0 && x < b.n && y < b.n && o >> (y * b.n + x) & 1) x += dx[d], y += dy[d], k++;
        if (!k || x < 0 || y < 0 || x >= b.n || y >= b.n) continue;
        State t = s; t.z[i] = y * b.n + x; sort(t.z.begin(), t.z.begin() + b.g); f(t);
    }
    if (lions) for (int i = 0; i < b.l; i++) for (int q = -1; q < 2; q += 2) for (int p = s.p[i] + q; p >= 0 && p + 1 < b.n; p += q) {
        u64 c = 1ULL << cell(b, i, q > 0 ? p + 1 : p);
        if ((o | b.water) & c) break;
        State t = s; t.p[i] = p; f(t);
        if (STAP) break;                     // one square per move
    }
}
struct Puzzle { string bord; int min, g, l, m, w, n; size_t size; };

static string draw(const Board &b, const State &s) {
    string t(b.n * b.n, '.');
    for (int i = 0; i < b.n * b.n; i++) { if (b.water >> i & 1) t[i] = 'o'; if (b.mound >> i & 1) t[i] = 'm'; }
    for (int i = 0; i < b.g; i++) t[s.z[i]] = 'g';
    for (int i = 0; i < b.l; i++) t[cell(b, i, s.p[i])] = t[cell(b, i, s.p[i] + 1)] = 'A' + i;
    return t;
}
static string canon(const string &t, int n) {   // the same board turned or mirrored counts as one
    string best;
    for (int k = 0; k < 8; k++) {
        string u(n * n, '.'); map<char, char> nm; char nx = 'A';
        for (int y = 0; y < n; y++) for (int x = 0; x < n; x++) { int a = x, c = y; if (k & 1) a = n - 1 - a; if (k & 2) c = n - 1 - c; if (k & 4) swap(a, c); u[y * n + x] = t[c * n + a]; }
        for (char &c : u) if (c >= 'A' && c <= 'D') { if (!nm.count(c)) nm[c] = nx++; c = nm[c]; }
        if (best.empty() || u < best) best = u;
    }
    return best;
}
static vector<vector<array<int, 2>>> layouts(int n) {
    if (n == 5) return {{{2, 0}, {4, 2}, {2, 4}, {0, 2}}, {{1, 1}, {3, 1}, {3, 3}, {1, 3}}, {{1, 0}, {4, 1}, {3, 4}, {0, 3}}};
    if (n == 6) return {{{2, 2}, {3, 2}, {3, 3}, {2, 3}}, {{2, 0}, {5, 2}, {3, 5}, {0, 3}}, {{1, 1}, {4, 1}, {4, 4}, {1, 4}}};
    return {{{3, 0}, {6, 3}, {3, 6}, {0, 3}, {3, 3}}, {{1, 1}, {5, 1}, {5, 5}, {1, 5}, {3, 3}}, {{2, 2}, {4, 2}, {4, 4}, {2, 4}, {3, 3}}};
}
// Is the puzzle just as short when the lions stay where they are? Then the lions are no use.
static int without(const Board &b, const State &s, int lim) {
    unordered_map<u64, int> d; vector<State> q{s}; d[key(b, s)] = 0;
    for (size_t h = 0; h < q.size() && q.size() < 60000; h++) { State c = q[h]; int e = d[key(b, c)]; if (solved(b, c)) return e; if (e >= lim) continue; moves(b, c, false, [&](const State &t) { if (d.emplace(key(b, t), e + 1).second) q.push_back(t); }); }
    return 999;
}
int main(int argc, char **argv) {
    if (argc < 2) return 1;
    if (string(argv[1]) == "tel") {          // reads 'n board' lines, prints the least number of moves of each
        if (argc > 2) STAP = string(argv[2]) != "slide";
        int n; char buf[64];
        while (scanf("%d %63s", &n, buf) == 2) {
            string t(buf); Board b; b.n = n; b.g = 0; b.l = 0; b.water = b.mound = 0; State s{}; map<char, int> first;
            for (int i = 0; i < n * n; i++) { char c = t[i]; if (c == 'o') b.water |= 1ULL << i; else if (c == 'm') b.mound |= 1ULL << i; else if (c == 'g') s.z[b.g++] = i; else if (c >= 'A' && c <= 'D') { if (!first.count(c)) first[c] = i; else { int a = first[c], k = c - 'A'; b.dir[k] = i - a == 1 ? 0 : 1; b.lane[k] = b.dir[k] ? a % n : a / n; s.p[k] = b.dir[k] ? a / n : a % n; b.l = max(b.l, k + 1); } } }
            sort(s.z.begin(), s.z.begin() + b.g);
            unordered_map<u64, int> d; vector<State> q{s}; d[key(b, s)] = 0; int best = -1;
            for (size_t h = 0; h < q.size(); h++) { State c = q[h]; int e = d[key(b, c)]; if (solved(b, c)) { best = e; break; } moves(b, c, true, [&](const State &u) { if (d.emplace(key(b, u), e + 1).second) q.push_back(u); }); }
            printf("%d\n", best);
        }
        return 0;
    }
    if (string(argv[1]) == "begin") {
    printf("// Puzzels van Gazellesprong, gemaakt door tools/make_gazellen.cpp: [bord, kleinste aantal zetten].\n// g gazelle, A-D leeuw, m boom (acacia), o drinkplaats. Van makkelijk naar moeilijk.\nconst GAZELLEN = {\n");
        return 0;
    }
    const int only = atoi(argv[1]); rng.seed(20261217 + only);
    const size_t CAP = 20000;                 // keeps the tip in the app fast
    const int WANT = 72;
    for (int n = only; n == only; n++) {
        vector<Puzzle> pool; set<string> seen; map<array<int, 5>, int> have;
        int lo = n - 3, hi = n == 5 ? 22 : n == 6 ? 27 : 32;
        for (int tries = 0; tries < (n == 5 ? 150000 : n == 6 ? 42000 : 42000); tries++) {
            Board b; b.n = n; b.g = 1 + rnd(n == 5 ? 3 : n == 6 ? 4 : 5); b.l = rnd(n == 5 ? 3 : n == 6 ? 4 : 5); int m = 1 + rnd(n == 5 ? 5 : n == 6 ? 7 : 9); b.water = b.mound = 0;
            auto L = layouts(n)[rnd(3)]; shuffle(L.begin(), L.end(), rng); int w = b.g + rnd(int(L.size()) - b.g + 1); if (w > (int)L.size()) continue;
            for (int i = 0; i < w; i++) b.water |= 1ULL << (L[i][1] * n + L[i][0]);
            u64 o = b.water; State s{}; bool ok = true;
            for (int i = 0; i < b.l && ok; i++) { ok = false; for (int k = 0; k < 30 && !ok; k++) { b.dir[i] = rnd(2); b.lane[i] = rnd(n); s.p[i] = rnd(n - 1); u64 c = lion(b, i, s.p[i]); if (!(o & c)) { o |= c; ok = true; } } }
            if (!ok) continue;
            auto free = [&]() { int c; do c = rnd(n * n); while (o >> c & 1); o |= 1ULL << c; return c; };
            for (int i = 0; i < m; i++) b.mound |= 1ULL << free();
            for (int i = 0; i < b.g; i++) s.z[i] = free();
            sort(s.z.begin(), s.z.begin() + b.g);
            unordered_map<u64, int> id; vector<State> q{s}; id[key(b, s)] = 0; bool big = false;
            for (size_t h = 0; h < q.size() && !big; h++) { State c = q[h]; moves(b, c, true, [&](const State &t) { if (id.emplace(key(b, t), (int)q.size()).second) q.push_back(t); }); big = q.size() > CAP; }
            if (big || q.size() < 12) continue;
            vector<int> dist(q.size(), -1), f; for (size_t i = 0; i < q.size(); i++) if (solved(b, q[i])) dist[i] = 0, f.push_back(i);
            if (f.empty()) continue;
            for (size_t h = 0; h < f.size(); h++) { int e = dist[f[h]]; moves(b, q[f[h]], true, [&](const State &t) { int j = id[key(b, t)]; if (dist[j] < 0) dist[j] = e + 1, f.push_back(j); }); }
            int top = dist[f.back()]; set<int> ds{top, top - 1, lo + rnd(max(1, top - lo + 1)), lo + rnd(max(1, top - lo + 1))};
            for (int want : ds) {
                if (want < lo || want > hi) continue; array<int, 5> kind{want, b.g, b.l, m, 0}; if (have[kind] > 5) continue;
                vector<int> c; for (int j : f) if (dist[j] == want) { bool dry = true; for (int i = 0; i < b.g; i++) if (b.water >> q[j].z[i] & 1) dry = false; if (dry) c.push_back(j); }
                if (c.empty()) continue; const State &z = q[c[rnd(c.size())]];
                if (b.l && want > 3 && without(b, z, want) <= want) continue;
                string t = draw(b, z), k = canon(t, n); if (!seen.insert(k).second) continue;
                have[kind]++; pool.push_back({t, want, b.g, b.l, m, w, n, q.size()});
            }
        }
        // Choose: the number of moves rises slowly, and the numbers of animals and mounds differ as much as possible
        shuffle(pool.begin(), pool.end(), rng); map<array<int, 3>, int> used; map<int, int> ug, ul, um; vector<Puzzle> out; vector<char> gone(pool.size(), 0);
        for (int i = 0; i < WANT; i++) {
            double goal = lo + (hi - lo) * pow(double(i) / (WANT - 1), 1.15); int best = -1; double bs = 1e9;
            for (size_t j = 0; j < pool.size(); j++) if (!gone[j]) { const Puzzle &p = pool[j]; double t = double(i) / WANT, sc = 5 * fabs(p.min - goal) + 6 * used[{p.g, p.l, p.m}] + .22 * ug[p.g] + .22 * ul[p.l] + .1 * um[p.m] + 1.1 * fabs(p.g - (1 + t * (n == 5 ? 2 : n == 6 ? 3 : 4))); if (p.l == 0 && t > .35) sc += 2; if (sc < bs) bs = sc, best = j; }
            if (best < 0) break; gone[best] = 1; const Puzzle &p = pool[best]; used[{p.g, p.l, p.m}]++; ug[p.g]++; ul[p.l]++; um[p.m]++; out.push_back(p);
        }
        stable_sort(out.begin(), out.end(), [](const Puzzle &a, const Puzzle &b) { return a.min != b.min ? a.min < b.min : a.g + a.l < b.g + b.l; });
        printf("  %d: [", n); for (size_t i = 0; i < out.size(); i++) printf("%s['%s', %d]", i ? ", " : "", out[i].bord.c_str(), out[i].min); printf("]%s\n", n < 7 ? "," : "");
        fprintf(stderr, "%dx%d: pool %zu, chosen %zu, moves %d-%d, combinations %zu\n  gazelles", n, n, pool.size(), out.size(), out.front().min, out.back().min, used.size());
        for (auto &a : ug) fprintf(stderr, " %d:%d", a.first, a.second); fprintf(stderr, "  lions"); for (auto &a : ul) fprintf(stderr, " %d:%d", a.first, a.second); fprintf(stderr, "  mounds"); for (auto &a : um) fprintf(stderr, " %d:%d", a.first, a.second);
        size_t mx = 0; for (auto &p : out) mx = max(mx, p.size); fprintf(stderr, "  largest group %zu\n", mx);
    }
}

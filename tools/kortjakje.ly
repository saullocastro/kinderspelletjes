% Altijd is Kortjakje ziek. An old tune, with an accompaniment made for this project.
\header { title = "Altijd is Kortjakje ziek" license = "CC0-1.0" maintainer = "Wiebelwoud" }
rechts = \relative c'' { \time 2/4
  c4 c | g' g | a a | g2 | f4 f | e e | d d8 e | c2 |
  g'4 g | f f | e e | d2 | g4 g | f f | e e | d4. e8 |
  c4 c | g' g | a a | g2 | f4 f | e e | d d8 e | c2 |
  c16 d c b c d e f | g a g fis g a b c | a b a gis a b c a | g fis g a g f e d | f g f e f e d c | e f e d e d c b | d e d c b a g b | c4 c, |
  g''16 a g f e f g e | f g f e d e f d | e f e d c d e c | d4 g, | g'16 a g f e f g e | f g f e d e f d | e f e d c d e c | d8 g, a b |
  c4 c | g' g | a a | g2 | f4 f | e e | d d8 e | c2 |
}
links = \relative c { \time 2/4
  c8 g' e g | e g c g | f c' a c | e, g c g | d g b g | c, g' e g | f, f' g, g' | c,4 c' |
  e,8 g c g | d g b g | c, g' c g | g, g' b g | e g c g | d g b g | c, g' c g | g, g' b g |
  c,8 g' e g | e g c g | f c' a c | e, g c g | d g b g | c, g' e g | f, f' g, g' | c,4 c' |
  c,8 g' e g | e g c g | f c' a c | e, g c g | d g b g | c, g' e g | f, f' g, g' | c,4 c' |
  e,8 g c g | d g b g | c, g' c g | g, g' b g | e g c g | d g b g | c, g' c g | g, g' b g |
  c,8 g' e g | e g c g | f c' a c | e, g c g | d g b g | c, g' e g | f, f' g, g' | c,2 |
}
\score { \new PianoStaff << \new Staff { \rechts } \new Staff { \links } >> }

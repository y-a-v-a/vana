# Noli me tangere (pointer-events: none)

In Titian's *Noli me tangere* (c. 1514) Mary Magdalene reaches for the risen Christ, and he pulls his cloak away from her hand: "Touch me not." CSS has a line for this. `pointer-events: none` keeps an element fully visible but takes it out of the browser's hit test, so every click goes to whatever lies behind it. Here that line is set on Christ and on nothing else.

The page asks you to touch the painting. Each click leaves a fingerprint on Magdalene, the tree, the sky or the castle. Click on Christ and the print lands behind him, sometimes sticking out from under his arm or his cloak. After a while the whole painting is dirty and he is still clean. The rule can be switched to `auto`, and then he can be touched like everything else. The Bible makes the same edit: ten verses after "Touch me not", Thomas is told "Reach hither thy finger" (John 20:17 and 20:27).

The mechanism is the argument (P1). The script does not decide who may be touched. It puts the print on whatever element the browser says was hit, and only the CSS line changes that answer. Web developers write this line for things that are only there to be looked at, such as overlays and decoration. That is also the rule for paintings in a museum, and it is the condition of any picture on a screen, where your finger only ever meets glass. A print of this page could show the clean Christ, but it could not let your hand pass through him.

It answers Titian, and also Duchamp's *Prière de toucher* (1947), the catalogue cover with a foam breast and the request "please touch". In the artist's own work it follows *la-trahison-des-images.be* (2012): Magritte's pipe cannot be smoked, and this body cannot be touched. The painting is used as a readymade (P2), the build is one image hung twice and one CSS property (P3), and the joke works before you know the verse (P7, P9).

The image is in the public domain. The fingerprints are drawn by the page, differently on every visit, and are not the visitor's. Nothing is stored or sent, and a reload cleans the painting (P8).

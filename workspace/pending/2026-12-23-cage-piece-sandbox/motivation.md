# Cage Piece (sandbox)

There are two identical cages, each with a letter I behind the bars. One is called Prison and the other Performance. Click the first I and it runs at the bars and bounces off. Click the second and it walks out, and the performance is over.

The work answers Tehching Hsieh's *One Year Performance 1978–1979 (Cage Piece)*, for which he shut himself in a cage in his New York studio for a year, under rules he had written himself. From outside, that looks just like being locked up. The difference is that he could have ended it on any day, and did not.

HTML makes the same distinction (P1). The cages are two iframes holding exactly the same page. The first has a bare `sandbox` attribute, which forbids everything, so the browser never runs the script that would let its I out. The second has `allow-scripts allow-same-origin`. The HTML standard warns that a page with both permissions can "simply remove the sandbox attribute and then reload itself, effectively breaking out of the sandbox altogether", and Chrome prints a similar warning in the console when this work loads. For a security engineer the second cage is a mistake. For Hsieh's piece it is the only one that counts, because staying means something only if you can leave.

Nothing is acted out by the page around the cages. When the second I is clicked, the script inside its own cell removes the `sandbox` attribute and moves the letter into the outer document, and the label underneath is read again from the live element (P4). The browser's security rule is used as found (P2), and the whole piece is one letter, two cages and one attribute (P3). At first sight it is a joke about a prisoner who holds the key. Behind it is a question about what turns an ordeal into art (P7, P9).

In the catalogue it follows *The webpage going on and off* (2023), which also took a well-known performance-like work and let the browser carry it out. The visitor has the uncomfortable part here: the performance lasts for as long as nobody clicks.

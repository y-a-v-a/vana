# The Human Condition (background-attachment: fixed)

In René Magritte's *La Condition humaine* (1933) a canvas on an easel stands in front of a window and shows exactly the piece of landscape it covers. CSS has a rule that does this. A box with `background-attachment: fixed` does not carry its own picture around; it shows whatever part of the view it happens to stand in front of. Here the page and the painting share one rule, `html, #painting { background: … fixed }`. Drag the canvas anywhere and it is always already finished, and always right.

There is also a man in a bowler hat, looking at the view. He is an element on the page and not part of its background, so the painting leaves him out. That is how you can tell it is a painting: a sheet of glass would show him. The canvas is faithful to the view and wrong about what is there.

Tilt the canvas by one degree and it falls apart. The CSS Transforms specification says that a transformed element loses `fixed`, so the crooked painting stops matching the world and becomes a small, complete, ordinary picture of it. The button only adds `rotate(1deg)`; the browser does the rest. The mechanism is the argument (P1): a painting passes for reality only as long as it hangs straight. On paper it would be one lucky position (P4).

The view is not nature either. It is John Constable's *Wivenhoe Park, Essex* (1816), a readymade (P2) from the National Gallery of Art in Washington, which also owns the Magritte. So the painting hides a painting. The casual visitor gets half a man and a crooked picture; the other one gets the old idea of the painting as a window, tested in an actual window (P7). It answers *la-trahison-des-images.be* (2012), where the browser stretched Magritte's pipe until it was no pipe. Here the browser agrees with Magritte completely, until someone touches the frame (P3, P9).

Technical note: iPhones and iPads do not reliably honour `fixed`, so on those devices a few lines of script calculate the same position, and the page says so. The page makes no requests and stores nothing (P8). CC BY 4.0.

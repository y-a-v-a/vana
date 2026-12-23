# Where There's a Will (visibility: hidden)

In March 1990 thirteen works were stolen from the Isabella Stewart Gardner Museum in Boston. Gardner's will says that nothing in her galleries may be changed, so the frames still hang there, empty. This page hangs four of them, to scale, around the Rembrandt self-portrait that the thieves took off the wall and left behind.

CSS has two ways to make a picture disappear. With `visibility: hidden` the browser stops painting it but keeps its place. With `display: none` its place goes too, and everything around it moves up. The first is Gardner's will. The second is what a museum without such a will would probably do: close the gap and rehang the room.

The four stolen paintings are really in the file, each inside its own frame. No frame has been given a size, so the only thing holding it open is the painting you cannot see. Choose `display: none` and the frames shrink to four gold studs beside a Rembrandt who suddenly has the wall to himself. No animation was made for this. It is what the browser does when the hidden pictures stop counting. A small script reads the layout back and reports how much wall the missing paintings take up: 4.34 m² under the will, 0.00 m² without it. The third option, `visibility: visible`, is disabled. Anyone who opens the inspector can enable it and return the paintings, but no reward will be paid.

Principles: P1 (the layout rule is the clause in the will), P2 (a museum's empty frames and a CSS keyword taken as found objects), P3 (three CSS rules do the work), P6 (a reward as the price of something that cannot be shown), P7 (frames that collapse for one viewer, an argument about absence for the other).

It answers y-a-v-a's *la-trahison-des-images.be* (2012), where the browser's layout stretched Magritte's pipe. There the layout changed a picture you could see. Here it keeps faith with pictures you cannot. Sophie Calle asked the Gardner's curators, guards and other staff to describe the missing works in *Last Seen…* (1991). This page asks the browser, which remembers only their sizes.

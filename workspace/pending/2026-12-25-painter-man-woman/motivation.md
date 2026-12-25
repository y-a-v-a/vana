# Painter − Man + Woman

AI stores words as lists of numbers, so you can do sums with them. The famous one is king − man + woman = queen. This page does the same sum with "painter", and the answer is "painting": take the man out, put a woman in, and she goes from the person who paints to the thing that hangs on the wall. Master becomes teacher, genius becomes imagination, composer becomes pianist, boss becomes boyfriend.

Then there is the checkbox. The famous sum only works because of a rule that is rarely mentioned: the answer may not be one of the words in the question. Untick it and painter − man + woman = painter. King gives king. The page then tries every word it has, and 9,362 of the 9,426 come back unchanged. The numbers had nothing against a woman painter. The rule did, because it crosses out the right answer and hands her the next word on the list.

Beside the sum hangs a painting that went through the same thing. Judith Leyster's *Carousing Couple* (1630) was sold as a Frans Hals for £4,500. When her monogram was found on it, the buyer sued and got part of the money back (1893). A man was subtracted, a woman was added, and the painting stayed the same. Her wall label takes its job title from the sum, so ticking the box turns "Judith Leyster, painter" into "Judith Leyster, painting".

The mechanism is the argument (P1, P10). Nothing is scripted: the page holds the real numbers of a public word model (GloVe, Stanford, 2014), and any of its words can be typed in. The choice of list matters too, and that belongs to the subject: this one is the 10,000 most common entries, and with 20,000 the barred painter becomes a sculptor instead. The work follows a 2020 paper by Nissim, van Noord and van der Goot, *Fair Is Better than Sensational: Man Is to Doctor as Woman Is to Doctor*.

It answers *But is it art?* (2025), where the answer was always YES, and *Modernipsum* (2012), which made art language by chance. Here the art language comes from strict order (P5), and the interesting part is who decided which answers do not count (P6). The casual visitor gets a rude sum. The other visitor gets the history of attribution in one checkbox (P7).

# Tainted Canvases May Not Be Exported

One of the six caryatids of the Erechtheion stands in the British Museum, taken down for Lord Elgin in the early 1800s. Her five sisters are in the Acropolis Museum in Athens, which keeps her place empty. In this work you can try to send her back. In Chrome the browser answers: "Tainted canvases may not be exported." I didn't write that sentence. It is Chrome's own error message, and it sounds like a museum lawyer.

The mechanism is the argument (P1). SVG has an element called `<foreignObject>`. The statue is drawn on a canvas from inside one. Chrome and Safari then mark the canvas as tainted: you can look at it, but no script can get the picture out. That is a real security rule, and nothing on the page fakes it. The cast is the same picture without the `<foreignObject>`, painted a little paler, and it goes to Athens without trouble. The British Museum Act 1963 (section 5) makes a similar distinction: the museum may give away duplicates, but hardly anything else.

The outcome is not fixed (P4). The page only asks, and each visitor's browser decides. If a browser has no objection, the statue leaves London, takes her place in Athens and the canvas in London is empty.

The element name and the error message are both readymades (P2), after Marcel Duchamp. The work also touches Walter Benjamin's essay on reproduction: here the copy may travel because it is a copy, and the original has to stay because it is the original (P6). It answers y-a-v-a's *la-trahison-des-images.be* (2012), where a plain browser rule also did the talking.

You can laugh at a browser that talks like a customs officer without knowing anything about Elgin. If you do know the story, the empty place in the photograph is the real one (P7). It takes two buttons (P3).

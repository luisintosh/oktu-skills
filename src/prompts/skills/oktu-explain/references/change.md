# Explaining a code change

The user is about to merge or live with code they didn't write. After one reply they should be able to say what changed,
why it's built this way and where it could bite. No phases, no list of topics, no question at the end: they ask if they
want more.

Read the whole diff against its base, and the code around it. The why is in the feature folder's `plan.md` and
`progress.md` (its `- decision` lines), in the pull request, or in the commits; when oktu-ship removed the folder, the
parent of the commit that did still holds it. Where nothing says why, call your reason a guess.

Cover these, sized to the change: a small one takes a few lines, and a part with nothing to say is left out. Write for
someone who knows the product but not this code: say what a mechanism does in everyday words, or with an analogy, before
its name or its line.

1. **What's different:** what someone can do now, or what no longer happens, in plain words.
2. **Before and after:** one real action followed through the old code and the new, side by side or as a small diagram,
   with the tool the host has for showing visuals in the chat, if any.
3. **The ideas in it:** the one to five things the change really does, each with what it's for and its `file:line`.
   Group the diff by purpose, not by file.
4. **Why this way:** the choices that shaped it, and what each one was chosen over.
5. **What could break:** the inputs, load or later edits that would, and what you'd see. Say which ones a test covers.

Explain, don't review: no verdict on the code. A bug you come across is told, not fixed; change no file. One that could
hurt someone, such as lost data or a double charge, opens the reply; a smaller one closes it. In oktu-ship's report it
goes under Needs you too.

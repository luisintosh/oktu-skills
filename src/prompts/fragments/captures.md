## Where it runs

On the user's **local setup, local database included**: their dev server when it's up and serves this checkout, else the
project's `dev` command on a free port, with their env files as they are. Adding records there and removing them is what
they expect, so a temporary database isn't the careful choice; it's for these cases only:

- the `- captures` line or the user says `separate`: the project's test setup, a temporary database, or containers when
  it already uses them;
- a part local can't do or that a rule below rules out. Say which in your reply, without asking.

The rules:

- **Local means on this machine.** Env files load by themselves, so before anything writes, check what the running
  product really connects to. Hosted, shared, staging and production databases, queues, storage and accounts stay off
  limits, whatever the answer: put a temporary one in their place. What would mail, charge or message someone runs in
  test mode or as a fake.
- **Touch only your own records.** Note everything you start or create in a temporary folder as you go, records by id.
  Containers, databases and accounts carry a name unique to this run; a record that shows in the picture has a natural
  one, with no tag. Don't reset, reseed, migrate or edit what's already there, or stop a server you didn't start. When
  you finish, also when the run fails, remove what you noted and nothing else, in the database itself when the product
  has no way to delete it.
- **Keep the user's records out of the picture**: sign in as an account you made, filter, or crop.

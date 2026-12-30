- **Silent failure:** errors propagate; no default masks a failed call.
- **Blast radius:** a changed shared symbol, signature, default or export has every caller found and updated.
- **Stale writes:** a write sends the version or id the client read when the user opened it, not one fetched since, and
  a target that changed in between is refused or handled as the spec says.

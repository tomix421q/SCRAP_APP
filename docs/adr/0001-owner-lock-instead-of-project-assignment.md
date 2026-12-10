# Owner and voluntary lock instead of assigning engineers to projects

Engineers were overwriting each other's part groups and labels. We do not assign engineers to projects. Instead, each part group and label has an owner, and the owner can lock it so that only they, a MODERATOR or an ADMIN can edit or delete it. Everyone else still sees it read-only. Locking is voluntary, so items stay open to every ENGINEER by default. Who may do what is defined once in code, not configured in the DB.

## Considered Options

- **Engineer ↔ project assignment** (rejected): one project can have several engineers for different processes (for example X540 assembly and a future X540 pre-process). Covering that would need a "process" concept that the data does not have. It would also make a MODERATOR assign projects for every new person and every new project.
- **Responsible engineers per part group, assigned by a MODERATOR** (rejected): it creates constant work for the MODERATOR, and engineers would keep asking each other for access.
- **Owner as the immutable creator** (rejected): ownership could not be handed over when someone leaves, and existing items have no recorded creator. Ownership is therefore set on create, can be claimed for unowned items, and can be changed by a MODERATOR.

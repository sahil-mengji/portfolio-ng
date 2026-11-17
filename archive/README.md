# Archived source

Inactive projects, earlier bento implementations, and files with no reachable application or documentation entry point are preserved here. Nothing was deleted.

`manifest.json` records the original paths and the reachability rules. The original directory structure is retained: for example, `archive/components/lenis-provider.tsx` was `components/lenis-provider.tsx`. Move a file or directory back to its original path to restore it, then restore any necessary imports/dependencies. Archived projects keep their original source and configuration, including their own documentation.

This directory is excluded from TypeScript, ESLint, and Tailwind scanning. It is reference material, not a runnable part of the current app. Files used by MDX source viewers and live demos remain in the active tree even when they have no ordinary runtime import.

The audit is conservative and operates on whole files; unused exports inside active modules are retained. Run `node scripts/archive-unused.mjs` to report new unreachable files. Review the output before using `--apply`.

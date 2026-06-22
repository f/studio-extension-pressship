# Pressship Studio Extension

Prototype Pressship extension for the experimental WordPress Studio extension API.

This extension is meant to be installed into a Studio build that includes the extension host prototype. It keeps the WordPress.org plugin development and publishing workflow outside Studio core while still letting Studio provide the shell, settings UI, account area, and local WordPress environment.

## What It Adds

- A plugin-development section in the Studio sidebar.
- A main content panel for local and remote plugin projects.
- A Development settings tab.
- A WordPress.org account section.
- WordPress.org login/session handling for plugin publishing workflows.
- Early project metadata, clone, version, and Playground workflow plumbing.

## Try It

In a Studio build with extension support:

1. Open Settings.
2. Go to Extensions.
3. Choose Git URL.
4. Install:

```text
https://github.com/f/studio-extension-pressship
```

For local development, choose Local directory and select this checkout.

## Notes

This is a proof of concept. Some workflows, especially Playground launch for mounted plugin/theme projects, depend on reusable Studio runtime hooks that are not part of the minimal extension-host PR yet. The extension is useful for trying the UI contribution model and for discussing which runtime APIs Studio should expose next.

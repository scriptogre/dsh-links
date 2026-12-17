# Link router

iOS has no setting that sends in-app links to Safari. This plugin does it for DSH.

- In the iOS Home Screen app, external HTTPS links open in Safari. This includes links and buttons that open a new window.
- GitHub pull request links open in the DSH Forge review tab on every platform.

## Install

1. Open **Plugins** in DSH.
2. Click **Add plugin**.
3. Enter `https://github.com/scriptogre/dsh-link-router`.
4. Enable the plugin.
5. Reopen the Home Screen app.

## Notes

- GitHub pull requests are matched at `github.com/<owner>/<repo>/pull/<number>`. Other hosts open as usual.
- The Forge bundle must be installed and enabled for pull request links.
- HTTP links stay in the app. The `x-safari-` handoff works with HTTPS only.
- The Safari handoff uses the `x-safari-` URL scheme. It is a WebKit workaround, not an Apple setting.
- The Safari handoff was not tested on iOS 27. Disable the plugin if a link misbehaves.

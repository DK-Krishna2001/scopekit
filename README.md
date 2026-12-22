# ScopeKit

A static, account-free proposal builder for freelancers. The fictional example illustrates a website redesign. Choose **New proposal** to start blank. The builder can also restore the example from its footer.

## Review and deployment

Open [the landing page](deploy/index.html) or [the builder](deploy/builder.html). For realistic browser storage behavior, serve the public folder on loopback using an installed Python 3 interpreter.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory deploy
```

Visit [localhost](http://127.0.0.1:8000/). Deploy only the contents of `deploy/` to a static HTTPS host. Relative links support subdirectories. There are no package installs, environment variables, tracking scripts, external assets, or backend services.

The source entry points are `index.html` for the editor and `landing.html` for the introduction. The build uses an explicit list of public files and rewrites navigation so the deployed home page is the introduction and the editor is `builder.html`. After source changes, rebuild and test with Node.js 22 or newer.

```sh
node build.cjs
node --test tests/*.test.cjs
```

## Using the builder

- Edit a single local draft. Add or remove deliverables and milestones, enter exclusions one per line, and specify revisions and terms. The mobile layout switches between Edit and Preview.
- Enter hours and hourly rates with a decimal point and up to two decimal places. Empty numeric inputs count as zero. Each line rounds half up to cents before summation. Currency selection changes the units displayed without converting values. The estimate includes only the listed work.
- Choose **Print / PDF** and the browser’s Save as PDF option. Disable browser headers and footers for a clean document. Check pagination at the intended paper size. Extended scopes can span several pages.
- Export JSON before changing projects, devices, or browsers. Import accepts a version 1 ScopeKit backup up to 1 MiB. Replacing the draft requires confirmation. Totals are recomputed from the imported rows.
- Local storage depends on the browser and origin. File URLs and private browsing can behave differently. Clearing site data removes the draft. Anyone with access to this browser profile or a JSON backup may be able to read it. Keep backups private. The app does not transmit proposal data.

## Launch and monetization

Before launch, check the sample and a longer proposal on US Letter and A4, including Safari. Review keyboard navigation, screen-reader output, and touch editing on real devices. Verify backup and restore on the intended host. Ask freelancers to scope a real project and observe where they hesitate, especially around exclusions and revisions.

A possible first paid offering is an optional pack of editable, industry-specific proposal templates. Test interest and willingness to pay before building a storefront. Compare support and maintenance costs with actual sales before expanding. The current app is free and includes no checkout or billing. Demand is unproven and earnings are not guaranteed.

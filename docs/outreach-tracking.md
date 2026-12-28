# Outreach tracking

Shows which teammate's messages bring visitors, what those visitors look at, and who books a call.

## Turn it on (once)

1. Create a project at [posthog.com](https://posthog.com) and choose the EU or US region.
2. In the PostHog project settings, copy the project API key (it starts with `phc_`).
3. In Vercel, open the project's environment variables and add these for **Production** only:
   - `NEXT_PUBLIC_POSTHOG_KEY`: the key
   - `NEXT_PUBLIC_POSTHOG_HOST`: `https://eu.i.posthog.com` or `https://us.i.posthog.com`, matching your region
4. Redeploy. The key is read at build time, so nothing is sent until you do.
5. Open the site from a teammate link and check that a `$pageview` with `outreach_rep` appears in PostHog's activity feed.

The outreach links and the tags on Cal.com bookings work without PostHog.

## Links for the team

Each person uses their own name and says where they are sending the link. No setup is needed for a new name.

| Send this | Opens |
| --- | --- |
| `bytestudio.website/go/rahul/whatsapp` | Home page |
| `bytestudio.website/go/rahul/email/apna-store` | The Apna Store case study |
| `bytestudio.website/go/rahul/linkedin?utm_campaign=clinics` | Home page, counted under the "clinics" campaign |

- Always spell a name and channel the same way. Capitals don't matter.
- The case study name is the last part of its address on the site. Test a new link before sending it.
- The credit lasts 30 days in that browser. If someone opens links from two teammates, the latest one gets the credit.

**Your own visits:** everyone on the team should open `https://www.bytestudio.website/?notrack=1` once in each browser they use, so their visits don't count. `?notrack=0` turns tracking back on.

## What is recorded

Every event carries `outreach_rep`, `outreach_channel` and `outreach_campaign` when the visitor came from a teammate's link.

| Event | Meaning |
| --- | --- |
| `booking_clicked` | Clicked through to the booking page. **The main lead signal.** |
| `email_clicked`, `email_copied` | Clicked or copied the email address |
| `cta_clicked` | Clicked a button that leads to the contact section. `plan` says which price card. |
| `section_viewed` | Stayed on a section for at least a second. `section` is its name, e.g. `pricing`. |
| `faq_opened` | Opened a question. `question` is its text. |
| `outbound_clicked` | Left for a project, product or social profile |
| `$pageview`, `$pageleave` | Page visits, with time on page and scroll depth |

Click events also have `location` (the section, `nav` or `footer`) and `label` (the button text).

## Reports worth making in PostHog

1. **Leads by teammate.** Trend of `booking_clicked`, `email_clicked` and `email_copied`, broken down by `outreach_rep`.
2. **Where visitors drop off.** Funnel: `$pageview`, then `section_viewed` where `section` is `pricing`, then `booking_clicked`.
3. **Which channel works.** Unique users on `$pageview` and on `booking_clicked`, broken down by `outreach_channel`.

## Confirmed bookings

`booking_clicked` counts clicks, not booked calls. For real bookings, look at the tracking details Cal.com stores with each one: `utm_content` is the teammate, `utm_source` the channel. Visitors who came on their own have `utm_source=website`.

## Limits

- Ad blockers, and visitors who ask not to be tracked, are not counted. Treat the numbers as a minimum.
- An email someone sends you carries no tag. Ask how they heard about you.
- A visitor who comes back in a new tab counts as a new visitor, because there are no cookies. The teammate still gets the credit.
- If you change what is tracked, update the privacy policy in `src/lib/legal.ts` first.

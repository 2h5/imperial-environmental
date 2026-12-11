# Placeholders to replace

Everything below is stand-in content for the demo. Search the HTML for the exact text to find each one.

## Contact details (every page: header, mobile menu, footer, CTA bands, contact page)
Now real, taken from the founder's business card:
- Main phone `(914) 299-7878` (`tel:+19142997878`), used everywhere: header phone, buttons, footer, contact page "Call" row. Office line `(914) 538-4777` (`tel:+19145384777`) is the "Office" row on the contact page and the second number in the footer contact list. The business card's office line `(845) 478-2424` is no longer shown anywhere on the site.
- Email `office@ny-ies.com`
- Address: 577 North Main St, Suite 105, Brewster, NY 10509 (footer and contact page)
- Founder: Nick Mgeladze (about page, name panel)

Still to confirm:
- Hours "Mon–Fri 7am–5pm": the times are from the owner, the days are assumed. The old "Sat by appointment" line was removed.
- Service area "Serving the New York Metro Area" (owner to confirm)
- Contact page service-area map: drawn from US Census county boundaries. The shaded counties (the five boroughs, Nassau and Suffolk, Westchester, and Bergen, Hudson, Essex, Passaic and Union in New Jersey) and the matching chips are a guess at the service area. The office is in Brewster (Putnam County), just north of where the map data ends, so a marker at the top edge points toward it rather than sitting on the exact spot. Owner to confirm. To change them, edit the shaded `map__area` paths and the chips in contact.html.
- "Licensed · Insured · Certified crews": no license numbers are shown. Add real ones if the owner wants them.
- Emergency response was removed from the site (home hero, footer, contact page card). If the owner does offer after-hours response, it can be added back.
- Footer line "Demo site · the contact form does not send yet": remove before launch.
- `SITE_URL` in `build.mjs` is empty. Set it to the live address before launch so pages get a canonical link and
  link previews get a working image (see README, Deploy).
- `index.html` carries the business details for search engines (name, phone, email, address, hours, founder) in a
  `application/ld+json` block in the head. It repeats what the footer and contact page say, including the assumed
  Mon–Fri days. If any of those change, change it there too.

## Proof points (home, trust row)
- `15+` years in business
- `1,200+` projects completed
- `0` lost-time incidents
- `7` services under one roof (matches the seven services listed on the site; replaced an unconfirmed "48 hrs to crew on site" figure)

## Testimonial (home)
- Removed. The home page used to carry an invented sample quote; the client has not supplied real testimonials, so the section is gone. Add one back only with a real, approved client quote.

## About page
- Owner name: filled in as Nick Mgeladze (name panel, About paragraph, "Off the clock"). The background and hobby copy around it is still invented, see below.
- About copy ("A local contractor who still answers the phone…"): placeholder, kept deliberately generic (no invented work history). Owner can swap in their real story.
- Credentials list: Asbestos Supervisor certification, EPA Lead Renovator (RRP), OSHA 40-hour HAZWOPER, Mold remediation training, OSHA 30 Construction. All generic; confirm and add the real ones.
- "Off the clock": fishing and hunting, per the client. Copy is deliberately generic (no places, catches or trophies) so nothing in it needs backing up. Photos are stock (`hobby-fishing.jpg`, `hobby-hunting.jpg`), not the owner's own.
- Motto "Do it right, prove it, and leave it better than we found it." and its note: draft, owner to confirm
- "How we work" values (Safety first / Plain answers / Documented): draft copy

## Services page
- All service descriptions, "What's included" and "Typical applications" lists are draft copy based on the brief. Owner to review for accuracy.
- FAQ answers (job durations, staying in the building, permits): general guidance, owner to confirm
- Power washing before/after: `driveway-before.jpg` is a digitally dirtied copy of `driveway.jpg`, captioned "Illustrative". Replace with a real before/after pair from a job.

## Regulatory resources page
- The Mold category (five links: NYC Health, the NYS Department of Labor Mold Program, NYS Labor Law Article 32,
  and two US EPA pages) was added during polish. It is not from the owner's original list. Each address was
  checked and loaded on 2026-11-20. Owner to confirm or trim.
- The ten original links are unchanged. Two old `gpo.gov` addresses now redirect to `govinfo.gov` and
  `labor.ny.gov` redirects to `dol.ny.gov`; they still work, but could be updated to the new addresses.
- "Regulatory Agencies" is now its own category instead of sitting under Lead-Based Paint.

## Power washing page
- All copy is draft: the three method blocks ("Good for" and "What's included" lists), the six process steps and the five FAQ answers (job length, pricing, whether the client needs to be there). Owner to review for accuracy.
- Before/after: same illustrative driveway pair as the home page. Replace with a real pair from a job.
- The four job photos are real (from the owner).

## Contact form
- **Live** through Formspree (free plan, 50 submissions a month): form "Imperial website · Inspection requests", ID `mvkrokkw`, in the owner's Formspree account.
- It currently delivers to the account's own Gmail address. To send to `office@ny-ies.com` instead, add it under Linked Emails on the Formspree Account page, click the verification link sent to that inbox, then pick it in the form's Settings.
- Once the domain is known, turn on "Restrict to domain" in the form's settings so only the live site can submit.
- Still to do: one real test submission from the live site, to confirm the email arrives.
- Each email has the subject "Inspection request: Name (services)". Replying goes straight to the visitor's email address.
- Spam: a hidden `_gotcha` field catches simple bots. Formspree's own spam filtering is on by default; turn on reCAPTCHA in Formspree only if spam gets through.
- If Formspree cannot be reached or refuses the message, the visitor sees an error with the phone number instead of a false "sent".
- Photo upload was removed: Formspree only accepts files on paid plans, and the owner can ask for photos when calling back.

## Photography
- Two real job photos from the owner are in place (asbestos and abatement, plus the "Contain" and "Remove" process steps). Everything else is still generic Unsplash stock (see `assets/img/CREDITS.md`). More variety would help: the owner's batch was one room, so lead, mold, power washing, demolition and a finished "after" shot are still needed.
- The services page opening photo (`brownstone-row.jpg`, a row of brownstones, captioned "Built before 1978") was supplied by the site owner; its source and licence are not recorded, so confirm it is cleared for use. A real Imperial
  job site would be better. The home page "Plan" step still uses the stock room with hills outside the windows.
- The job photos were toned down to sit with the stock (less saturation, slightly warmer), and the hospital
  entrance photo was cropped so the building's name is not readable. The untouched files are in
  `assets/img/originals/`. Owner to confirm the client is happy to be shown at all.
- The About portrait is shown in its supplied colours, red backdrop included, as the client asked. Do not
  re-grade or desaturate it.
- Do not upload `assets/img/11_6_imgs/` with the site. Those originals are ~130 MB and contain GPS location data.

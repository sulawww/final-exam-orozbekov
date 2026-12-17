# Kezek - online queue for a bank branch

**Live app:** https://sulawww.github.io/final-exam-orozbekov/  
**Repository:** https://github.com/sulawww/final-exam-orozbekov

People wait for hours in bank queues. Kezek gives a place in an online queue and shows how long the wait is.

## My card
| Student | Project | Theme | Variant | Special rule |
|---|---|---|---|---|
| Sultan Orozbekov | 2. Kezek (online queue) | Retro Terminal (black, green) | Bank branch | Cancel ticket button |

## Business rules (in my own words)
- A visitor takes a ticket with a name and a service. The number is the biggest number so far plus 1 (1, 2, 3...). Numbers are never reused.
- Wait time = number of Waiting people before you x 10 minutes. The 4th person waits 30 min.
- The staff button **Served** changes the status from Waiting to Served.
- The special rule: the **Cancel** button changes a Waiting ticket to Cancelled. Everyone behind moves up by 10 minutes.
- Only Waiting tickets can be served or cancelled.
- Now serving = the Waiting ticket with the smallest number.
- More than 10 Waiting (11 or more) shows the red banner **Long queue**.
- A name shorter than 2 letters or no service = error, the ticket is not saved.

All rules are functions in `logic.js`. `app.js` only talks to Supabase and draws the page.

## Files
`index.html` page, `style.css` theme, `app.js` page and database code, `logic.js` rules, `schema.sql` database table and security policies.

## Database
Supabase table `tickets` (id, name, service, status, number, created_at). Row Level Security is on: visitors can read, insert, and change only the status of a Waiting ticket. Only the public publishable key is in the code.

## Rules I tested
| Case | Result |
|---|---|
| 4th person, 3 Waiting before | 30 min |
| 10 Waiting | no banner |
| 11 Waiting | red Long queue banner |
| Cancel a Waiting ticket | leaves the list, others wait 10 min less |
| Empty name | error, not saved |

## AI log
1. Prompt: "Build the web app of my project (Kezek, Bank branch, Retro Terminal, Cancel ticket button), connect Supabase, deploy on GitHub."
2. Prompt: "моему другу нужно сделать тоже самое его имя Sultan Orozbekov. Do everything required in the file sent before."
3. Prompt: "i want you to do everything for him" (connect my Supabase project, deploy on GitHub Pages, check the live site)

**One mistake of the AI:** the second AI first started to write the whole project again from zero, without checking that my repository already had working code. If we had uploaded its files, it would have replaced my code. We noticed it, stopped it and kept my code: we only added the Supabase URL and key and turned on GitHub Pages.

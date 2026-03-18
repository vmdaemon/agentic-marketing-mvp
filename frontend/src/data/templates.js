const templates = [
  {
    id: 'hotels-pre-arrival',
    industry: 'Hotels',
    category: 'Guest Journey',
    name: 'Pre-Arrival Excitement',
    description: 'Build anticipation for guests arriving within three days with premium concierge touches.',
    tags: ['Pre-arrival', 'Upsell', 'Luxury'],
    goal_text: 'Delight upcoming hotel guests arriving in three days with premium upgrade opportunities, concierge touchpoints, and itinerary planning support.',
    email_subject: 'Your stay at [Hotel Name] is almost here ✨',
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background-color:#f4f4f4;font-family:'Helvetica Neue',Arial,sans-serif;color:#1b1b1b;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f4f4;padding:32px 0;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background-color:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #ead9b4;">
            <tr>
              <td style="padding:0;">
                <div style="background:#1c1c1c url('https://placehold.co/600x240') center/cover no-repeat;height:240px;">
                  <table width="100%" height="100%">
                    <tr>
                      <td style="padding:32px;">
                        <span style="display:inline-block;padding:8px 16px;border-radius:999px;background-color:rgba(255,215,0,0.12);color:#f1c04c;font-size:12px;font-weight:600;">Your Arrival Awaits</span>
                      </td>
                    </tr>
                  </table>
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:36px;">
                <h1 style="margin:0 0 16px;font-size:28px;color:#1c1c1c;">Just three sleeps until [Hotel Name] welcomes you</h1>
                <p style="margin:0 0 16px;line-height:1.6;">Hi [Guest First Name],</p>
                <p style="margin:0 0 16px;line-height:1.6;">We are preparing your arrival on <strong>[Arrival Date]</strong>, and our concierge team is already curating the perfect stay. Here is how to elevate your visit before you even check in.</p>
                <div style="margin:24px 0;padding:20px;border:1px solid #ead9b4;border-radius:16px;background:linear-gradient(135deg,#fffaf0,#fff4d8);">
                  <h2 style="margin:0 0 12px;font-size:20px;color:#b8860b;">Unlock complimentary perks</h2>
                  <ul style="margin:0;padding-left:20px;color:#1f1f1f;line-height:1.6;">
                    <li>Check eligibility for a <strong>suite upgrade</strong> — reply to confirm interest.</li>
                    <li>Reserve a <strong>spa experience</strong> with 15% pre-arrival savings.</li>
                    <li>Preview the <strong>local weather</strong> for [Arrival City] and pack the perfect wardrobe.</li>
                  </ul>
                </div>
                <table width="100%" cellspacing="0" cellpadding="0" style="margin:28px 0;border-collapse:separate;border-spacing:0 12px;">
                  <tr>
                    <td style="background-color:#11181f;color:#f5f5f5;padding:16px 20px;border-radius:14px;">
                      <strong>Your concierge</strong><br/>
                      [Concierge Name], available at <a href="tel:[Concierge Phone]" style="color:#f5d67b;text-decoration:none;">[Concierge Phone]</a>
                    </td>
                  </tr>
                  <tr>
                    <td style="background-color:#faf5e6;color:#1b1b1b;padding:16px 20px;border-radius:14px;">
                      <strong>Early check-in</strong><br/>
                      Request priority check-in for an additional [Upgrade Fee] — limited availability.
                    </td>
                  </tr>
                </table>
                <div style="margin:32px 0;">
                  <a href="[Itinerary Builder URL]" style="display:inline-block;padding:16px 32px;border-radius:999px;background:linear-gradient(120deg,#f8d77a,#d0a94a);color:#1b1b1b;font-weight:600;text-decoration:none;">Curate your stay</a>
                </div>
                <p style="margin:0 0 12px;line-height:1.6;">We cannot wait to welcome you. If there is anything we can arrange before your flight, simply reply to this email.</p>
                <p style="margin:0;line-height:1.6;">Warmly,<br/>The [Hotel Name] Team</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: 'Hi [Guest First Name], the team at [Hotel Name] is ready for your arrival on [Arrival Date]. Reply if you would like to request early check-in or spa reservations.',
    best_send_time: 'Thursday 4PM',
    recommended_segment: 'upcoming_guests_3_days',
    expected_open_rate: '58%',
    difficulty: 'Intermediate',
    channel: 'Both',
  },
  {
    id: 'education-exam-prep',
    industry: 'Tutoring',
    category: 'Exam Prep',
    name: 'Exam Prep Intensive Promo',
    description: 'Promote 30-day exam bootcamp with stats, checklist, pricing tiers, and urgency.',
    tags: ['Exam Prep', 'Urgency', 'Promo'],
    goal_text: 'Drive enrollment into intensive exam prep 30 days before exams using urgency, success stats, and tiered pricing.',
    email_subject: '30 days to [Exam Name] — are you ready?',
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#fff8ec;font-family:'Inter',Arial,sans-serif;color:#261a0a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:36px 0;background:#fff8ec;">
      <tr>
        <td align="center">
          <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:20px;border:1px solid #f2dfc9;overflow:hidden;">
            <tr>
              <td style="padding:34px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(248,154,55,0.16);color:#f89a37;font-size:12px;font-weight:600;">Countdown Alert</span>
                <h1 style="margin:24px 0 16px;font-size:26px;">30 days left until [Exam Name]</h1>
                <p style="margin:0 0 16px;line-height:1.6;">Join our intensive prep cohort starting <strong>[Start Date]</strong>. Students in this program have a <strong>[Pass Rate]% pass rate</strong> and improve scores by an average of <strong>[Score Increase] points</strong>.</p>
                <div style="margin:24px 0;padding:20px;border-radius:18px;background:#fff3e1;border:1px solid #f2dfc9;">
                  <strong>What you get</strong>
                  <ul style="margin:12px 0 0;padding-left:20px;line-height:1.6;color:#5d4630;">
                    <li>Daily live drills + adaptive homework</li>
                    <li>1:1 coaching session every week</li>
                    <li>Simulated exam with proctor feedback</li>
                  </ul>
                </div>
                <table width="100%" cellspacing="0" cellpadding="0" style="margin:24px 0;border-collapse:collapse;">
                  <tr>
                    <th style="padding:16px;background:#fff3e1;text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#5d4630;">Plan</th>
                    <th style="padding:16px;background:#fff3e1;text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#5d4630;">Includes</th>
                    <th style="padding:16px;background:#fff3e1;text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#5d4630;">Price</th>
                  </tr>
                  <tr>
                    <td style="padding:16px;border-bottom:1px solid #f2dfc9;"><strong>Core Intensive</strong></td>
                    <td style="padding:16px;border-bottom:1px solid #f2dfc9;">Daily drills + weekend workshops</td>
                    <td style="padding:16px;border-bottom:1px solid #f2dfc9;">$[Price Core]</td>
                  </tr>
                  <tr>
                    <td style="padding:16px;border-bottom:1px solid #f2dfc9;"><strong>Premium Coaching</strong></td>
                    <td style="padding:16px;border-bottom:1px solid #f2dfc9;">Core + 1:1 weekly coaching + essay reviews</td>
                    <td style="padding:16px;border-bottom:1px solid #f2dfc9;">$[Price Premium]</td>
                  </tr>
                  <tr>
                    <td style="padding:16px;"><strong>Ultimate Guarantee</strong></td>
                    <td style="padding:16px;">Premium + score guarantee + extra mock exams</td>
                    <td style="padding:16px;">$[Price Ultimate]</td>
                  </tr>
                </table>
                <div style="padding:20px;border-radius:18px;background:#261a0a;color:#ffffff;">
                  <strong>Enroll by [Enrollment Deadline]</strong>
                  <p style="margin:12px 0 0;">Early bird discount ends in <strong>[Countdown Timer Placeholder]</strong>.</p>
                </div>
                <a href="[Exam Prep URL]" style="display:inline-block;margin-top:26px;padding:16px 34px;border-radius:999px;background:#f89a37;color:#261a0a;font-weight:600;text-decoration:none;">Claim your seat</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: '[Tutor Name]: 30 days until [Exam Name]! Join the intensive prep starting [Start Date] — limited seats. Info: [Exam Prep Short Link]',
    best_send_time: 'Saturday 10AM',
    recommended_segment: 'exam_leads_30d',
    expected_open_rate: '46%',
    difficulty: 'Intermediate',
    channel: 'Both',
  },
  {
    id: 'education-parent-report',
    industry: 'Tutoring',
    category: 'K12',
    name: 'Parent Update Report (K-12)',
    description: 'Weekly parent update with subject table, homework completion, and portal link.',
    tags: ['Parent Communication', 'Progress Report', 'K-12'],
    goal_text: 'Provide parents with a clear weekly progress report including subject scores, homework status, and next session reminders.',
    email_subject: "[Child Name]'s weekly progress at [Tutor Name]",
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#f4f7fb;font-family:'Inter',Arial,sans-serif;color:#14233a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:36px 0;background:#f4f7fb;">
      <tr>
        <td align="center">
          <table role="presentation" width="620" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:20px;border:1px solid #d9e3f2;overflow:hidden;">
            <tr>
              <td style="padding:34px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(67,97,238,0.12);color:#4361ee;font-size:12px;font-weight:600;">Weekly Parent Report</span>
                <h1 style="margin:24px 0 16px;font-size:26px;">Highlights for [Child Name]</h1>
                <table width="100%" cellspacing="0" cellpadding="0" style="margin:24px 0;border-collapse:collapse;">
                  <tr>
                    <th style="padding:14px;background:#f4f7fb;text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#4c5b70;">Subject</th>
                    <th style="padding:14px;background:#f4f7fb;text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#4c5b70;">Focus</th>
                    <th style="padding:14px;background:#f4f7fb;text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#4c5b70;">Score</th>
                  </tr>
                  <tr>
                    <td style="padding:14px;border-bottom:1px solid #e3e9f3;">Math</td>
                    <td style="padding:14px;border-bottom:1px solid #e3e9f3;">[Math Focus]</td>
                    <td style="padding:14px;border-bottom:1px solid #e3e9f3;">[Math Score]</td>
                  </tr>
                  <tr>
                    <td style="padding:14px;border-bottom:1px solid #e3e9f3;">Reading</td>
                    <td style="padding:14px;border-bottom:1px solid #e3e9f3;">[Reading Focus]</td>
                    <td style="padding:14px;border-bottom:1px solid #e3e9f3;">[Reading Score]</td>
                  </tr>
                  <tr>
                    <td style="padding:14px;">Science</td>
                    <td style="padding:14px;">[Science Focus]</td>
                    <td style="padding:14px;">[Science Score]</td>
                  </tr>
                </table>
                <div style="margin:24px 0;padding:20px;border-radius:18px;background:#f4f7fb;border:1px solid #d9e3f2;">
                  <strong>Homework completion</strong>
                  <p style="margin:10px 0 0;color:#4c5b70;">[Homework Completion]% completed · [Missing Assignments] outstanding.</p>
                </div>
                <div style="padding:20px;border-radius:18px;background:#14233a;color:#ffffff;">
                  <strong>Teacher note</strong>
                  <p style="margin:12px 0 0;">“[Teacher Note]”</p>
                </div>
                <div style="margin:24px 0;padding:20px;border-radius:18px;background:#f4f7fb;border:1px solid #d9e3f2;">
                  <strong>Next session</strong>
                  <p style="margin:10px 0 0;color:#4c5b70;">[Next Session Date] at [Next Session Time] · Tutor: [Tutor Name]</p>
                </div>
                <a href="[Parent Portal URL]" style="display:inline-block;padding:16px 34px;border-radius:999px;background:#4361ee;color:#ffffff;font-weight:600;text-decoration:none;">Open parent portal</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: '[Tutor Name]: Weekly progress for [Child Name] is ready. Check subjects + homework: [Parent Portal Short Link]',
    best_send_time: 'Sunday 7PM',
    recommended_segment: 'parents_active_students',
    expected_open_rate: '71%',
    difficulty: 'Beginner',
    channel: 'Both',
  },
  {
    id: 'education-progress-milestone',
    industry: 'Tutoring',
    category: 'Engagement',
    name: 'Progress Milestone Celebration',
    description: 'Celebrate 50% completion with progress bar, next module preview, and referral bonus.',
    tags: ['Milestone', 'Retention', 'Encouragement'],
    goal_text: 'Congratulate students on reaching the halfway point, preview upcoming content, and encourage referrals.',
    email_subject: "Halfway there, [First Name] 🎓 — you're crushing it",
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#f1f7ff;font-family:'Inter',Arial,sans-serif;color:#102a43;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:36px 0;background:#f1f7ff;">
      <tr>
        <td align="center">
          <table role="presentation" width="620" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:20px;border:1px solid #d7e8ff;overflow:hidden;">
            <tr>
              <td style="padding:34px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(59,158,255,0.12);color:#3b9eff;font-size:12px;font-weight:600;">Milestone Reached</span>
                <h1 style="margin:24px 0 16px;font-size:26px;">You are 50% through [Course Name]</h1>
                <div style="margin:20px 0;padding:20px;border-radius:18px;background:#f5f9ff;border:1px solid #d7e8ff;">
                  <strong>Progress tracker</strong>
                  <div style="margin-top:12px;background:#d7e8ff;border-radius:12px;height:16px;position:relative;">
                    <div style="position:absolute;top:0;left:0;height:16px;border-radius:12px;background:linear-gradient(120deg,#3b9eff,#1f6feb);width:50%;"></div>
                  </div>
                  <p style="margin:12px 0 0;color:#486581;">Lessons completed: [Lessons Completed] / [Total Lessons]</p>
                </div>
                <div style="margin:24px 0;padding:20px;border-radius:18px;background:rgba(31,111,235,0.1);border:1px solid rgba(31,111,235,0.22);">
                  <strong>Next up</strong>
                  <p style="margin:10px 0 0;color:#486581;">Module [Next Module Number]: [Next Module Title]<br/>Focus: [Next Module Focus]. Expect hands-on labs and instructor office hours on [Office Hours Date].</p>
                </div>
                <div style="padding:20px;border-radius:18px;background:#102a43;color:#ffffff;">
                  <strong>Keep the momentum</strong>
                  <ul style="margin:12px 0 0;padding-left:20px;line-height:1.6;">
                    <li>Join the live study session on [Study Session Date].</li>
                    <li>Submit your project draft by [Draft Deadline].</li>
                    <li>Book time with your mentor if you need feedback.</li>
                  </ul>
                </div>
                <div style="margin:24px 0;padding:20px;border-radius:18px;background:#f5f9ff;border:1px solid #d7e8ff;">
                  <strong>Refer a friend</strong>
                  <p style="margin:10px 0 0;color:#486581;">Invite someone to join the next cohort and you both earn a $50 tuition credit. Use your link: [Referral Link]</p>
                </div>
                <a href="[Dashboard URL]" style="display:inline-block;padding:16px 34px;border-radius:999px;background:#3b9eff;color:#ffffff;font-weight:600;text-decoration:none;">Jump back into the course</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: 'Amazing work, [First Name]! You\'re 50% through [Course Name]. Preview what\'s next + join the study session: [Dashboard Short Link]',
    best_send_time: 'Sunday 6PM',
    recommended_segment: 'students_50_percent',
    expected_open_rate: '52%',
    difficulty: 'Beginner',
    channel: 'Both',
  },
  {
    id: 'education-course-enrollment',
    industry: 'Tutoring',
    category: 'Enrollment',
    name: 'Course Enrollment Nudge',
    description: 'Re-engage leads with course highlights, outcomes, and CTA.',
    tags: ['Enrollment', 'Nurture', 'Higher Ed'],
    goal_text: 'Encourage prospects who browsed a course but did not enroll to secure their spot using proof points and deadline urgency.',
    email_subject: "[First Name], your spot in [Course Name] is still open",
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#eef4ff;font-family:'Inter',Arial,sans-serif;color:#14213d;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:36px 0;background:#eef4ff;">
      <tr>
        <td align="center">
          <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:20px;border:1px solid #d9e4ff;overflow:hidden;">
            <tr>
              <td style="padding:34px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(66,133,244,0.12);color:#3b7bf8;font-size:12px;font-weight:600;">Enrollment Reminder</span>
                <h1 style="margin:24px 0 16px;font-size:26px;">Secure your seat in [Course Name]</h1>
                <p style="margin:0 0 16px;line-height:1.6;">Hi [First Name], we noticed you explored <strong>[Course Name]</strong> but did not complete enrollment. Only [Seats Remaining] seats remain before the cohort closes on [Deadline Date].</p>
                <div style="margin:24px 0;padding:20px;border-radius:18px;background:#f4f8ff;border:1px solid #d9e4ff;">
                  <strong>Course snapshot</strong>
                  <ul style="margin:12px 0 0;padding-left:20px;line-height:1.6;color:#283757;">
                    <li>Duration: [Duration Weeks] weeks · Live sessions: [Live Sessions Per Week]</li>
                    <li>Instructor: [Instructor Name], [Credentials]</li>
                    <li>Career outcome: [Career Outcome Statement]</li>
                  </ul>
                </div>
                <div style="padding:20px;border-radius:18px;background:#14213d;color:#ffffff;">
                  <strong>Student results</strong>
                  <p style="margin:12px 0 0;">94% of graduates land roles within 90 days · Average salary uplift: [Salary Uplift]%</p>
                </div>
                <div style="margin:24px 0;padding:20px;border-radius:18px;background:rgba(66,133,244,0.08);border:1px solid rgba(66,133,244,0.2);">
                  <strong>Peer review highlight</strong>
                  <p style="margin:12px 0 0;color:#283757;font-style:italic;">“[Student Testimonial]” — [Alumni Name], Class of [Year]</p>
                </div>
                <a href="[Enrollment URL]" style="display:inline-block;padding:16px 34px;border-radius:999px;background:#3b7bf8;color:#ffffff;font-weight:600;text-decoration:none;">Enroll now</a>
                <p style="margin:26px 0 0;font-size:12px;color:#283757;">Have questions? Reply to this email or schedule a call with our advisors.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: '[Tutor Name]: Your seat in [Course Name] is still available! Enroll by [Deadline Date] to start on [Start Date]. Finish signup: [Enrollment Short Link]',
    best_send_time: 'Thursday 12PM',
    recommended_segment: 'course_browsers_no_signup',
    expected_open_rate: '43%',
    difficulty: 'Intermediate',
    channel: 'Both',
  },
  {
    id: 'restaurants-catering-outreach',
    industry: 'Restaurants',
    category: 'Catering',
    name: 'Catering & Events Outreach (B2B)',
    description: 'Promote corporate catering with package table, testimonials, and CTA.',
    tags: ['B2B', 'Catering', 'Events'],
    goal_text: 'Pitch catering services to corporate clients with package tiers, capacities, and testimonial proof.',
    email_subject: 'Planning a corporate event? We handle everything.',
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#f3f6f9;font-family:'Inter',Arial,sans-serif;color:#1c2730;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:40px 0;background:#f3f6f9;">
      <tr>
        <td align="center">
          <table role="presentation" width="660" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:22px;border:1px solid #dbe3ea;overflow:hidden;">
            <tr>
              <td style="padding:38px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(40,149,192,0.12);color:#2895c0;font-size:12px;font-weight:600;">Catering Studio</span>
                <h1 style="margin:24px 0 16px;font-size:26px;">Corporate catering without the stress</h1>
                <p style="margin:0 0 16px;line-height:1.6;">Work with our event specialists to design menus your guests will remember. From boardroom lunches to 500-guest galas, we handle the details.</p>
                <table width="100%" cellspacing="0" cellpadding="0" style="margin:24px 0;border-collapse:collapse;">
                  <tr>
                    <th style="padding:16px;background:#f3f6f9;text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#4c5e6a;">Package</th>
                    <th style="padding:16px;background:#f3f6f9;text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#4c5e6a;">Capacity</th>
                    <th style="padding:16px;background:#f3f6f9;text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#4c5e6a;">Highlights</th>
                  </tr>
                  <tr>
                    <td style="padding:16px;border-bottom:1px solid #e6edf3;"><strong>Executive Lunch</strong></td>
                    <td style="padding:16px;border-bottom:1px solid #e6edf3;">10–40 guests</td>
                    <td style="padding:16px;border-bottom:1px solid #e6edf3;">Seasonal chef menu, vegan options, concierge delivery</td>
                  </tr>
                  <tr>
                    <td style="padding:16px;border-bottom:1px solid #e6edf3;"><strong>Summit Reception</strong></td>
                    <td style="padding:16px;border-bottom:1px solid #e6edf3;">40–150 guests</td>
                    <td style="padding:16px;border-bottom:1px solid #e6edf3;">Live action stations, sommelier pairings, styling team</td>
                  </tr>
                  <tr>
                    <td style="padding:16px;"><strong>Signature Gala</strong></td>
                    <td style="padding:16px;">150–500 guests</td>
                    <td style="padding:16px;">On-site chefs, full bar service, décor curation, staffing</td>
                  </tr>
                </table>
                <div style="padding:22px;border-radius:18px;background:#f3f6f9;border:1px solid #dbe3ea;">
                  <strong>Trusted by teams like:</strong>
                  <p style="margin:12px 0 0;color:#4c5e6a;">[Client Logo Placeholder Row]</p>
                </div>
                <div style="margin:24px 0;padding:22px;border-radius:18px;background:#1c2730;color:#ffffff;">
                  <strong>“[Testimonial Quote]”</strong>
                  <p style="margin:12px 0 0;">— [Client Name], [Company]</p>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:16px;margin:24px 0;">
                  <a href="[Quote Request URL]" style="flex:1;min-width:220px;text-align:center;padding:16px 0;border-radius:999px;background:#2895c0;color:#ffffff;font-weight:600;text-decoration:none;">Request a quote</a>
                  <a href="[Menu Download URL]" style="flex:1;min-width:220px;text-align:center;padding:16px 0;border-radius:999px;border:2px solid #2895c0;color:#2895c0;font-weight:600;text-decoration:none;">Download catering menu</a>
                </div>
                <p style="margin:0;color:#4c5e6a;">Dedicated account manager: [Account Manager Name] · <a href="tel:[Account Manager Phone]" style="color:#2895c0;text-decoration:none;">[Account Manager Phone]</a> · <a href="mailto:[Account Manager Email]" style="color:#2895c0;text-decoration:none;">[Account Manager Email]</a></p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: '[Restaurant Name] Catering: Ready for Q2 events? Packages for 10–500 guests. Request a proposal: [Quote Short Link]',
    best_send_time: 'Wednesday 9AM',
    recommended_segment: 'corporate_prospects',
    expected_open_rate: '37%',
    difficulty: 'Intermediate',
    channel: 'Both',
  },
  {
    id: 'restaurants-loyalty-birthday',
    industry: 'Restaurants',
    category: 'Loyalty',
    name: 'Loyalty Points & Birthday Reward',
    description: 'Celebrate member birthdays with rewards, points update, and bring-a-friend bonus.',
    tags: ['Birthday', 'Loyalty', 'Rewards'],
    goal_text: 'Delight loyalty members during birthday month with celebratory design, reward details, and referral bonus.',
    email_subject: 'Happy Birthday [First Name] 🎂 — your gift is inside',
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#fdf2ff;font-family:'Inter',Arial,sans-serif;color:#271430;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:36px 0;background:#fdf2ff;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:20px;border:1px solid #f0daf6;overflow:hidden;">
            <tr>
              <td style="padding:34px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(239,126,190,0.16);color:#ef7ebe;font-size:12px;font-weight:600;">Birthday Reward</span>
                <h1 style="margin:24px 0 16px;font-size:26px;">Cheers to you, [First Name]!</h1>
                <p style="margin:0 0 16px;line-height:1.6;">Celebrate with us this month and enjoy a <strong>complimentary dessert or 20% off</strong> your next meal at [Restaurant Name].</p>
                <div style="margin:20px 0;padding:20px;border-radius:18px;background:#fdf5ff;border:1px solid #f0daf6;">
                  <strong>Your reward details</strong>
                  <ul style="margin:12px 0 0;padding-left:20px;line-height:1.6;color:#5a3a65;">
                    <li>Offer valid any day in [Birthday Month]</li>
                    <li>Bring a friend and they receive a complimentary welcome cocktail</li>
                    <li>Use code BDAY[Member ID] when reserving</li>
                  </ul>
                </div>
                <div style="padding:20px;border-radius:18px;background:#271430;color:#ffffff;">
                  <strong>Your points balance:</strong> <span style="font-size:24px;font-weight:700;">[Points Balance]</span>
                  <p style="margin:12px 0 0;">Only [Points to Next Tier] points to reach the next tier.</p>
                </div>
                <div style="margin:24px 0;padding:20px;border-radius:18px;background:rgba(239,126,190,0.12);border:1px solid rgba(239,126,190,0.24);">
                  <strong>Refer a friend bonus</strong>
                  <p style="margin:10px 0 0;color:#5a3a65;">Share your link and both of you earn 200 points when they dine in before [Referral Expiry Date].</p>
                </div>
                <a href="[Reservation URL]" style="display:inline-block;padding:16px 34px;border-radius:999px;background:#ef7ebe;color:#271430;font-weight:600;text-decoration:none;">Reserve your birthday dinner</a>
                <p style="margin:26px 0 0;font-size:12px;color:#5a3a65;">To opt out of birthday messages, update preferences <a href="[Preference URL]" style="color:#ef7ebe;text-decoration:none;">here</a>.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: 'Happy birthday [First Name]! Celebrate at [Restaurant Name] with a free dessert or 20% off this month. Book now: [Reservation Short Link]',
    best_send_time: '1st day of birthday month',
    recommended_segment: 'loyalty_birthday_month',
    expected_open_rate: '69%',
    difficulty: 'Beginner',
    channel: 'Both',
  },
  {
    id: 'restaurants-weekly-specials',
    industry: 'Restaurants',
    category: 'Promotions',
    name: 'Weekly Specials & New Menu Items',
    description: 'Drive midweek visits with dish highlights, chef note, and reservation CTA.',
    tags: ['Weekly Specials', 'New Menu', 'Dine-in'],
    goal_text: 'Boost midweek traffic by highlighting new dishes, chef commentary, and reservation plus delivery links.',
    email_subject: 'This week at [Restaurant]: 3 dishes you need to try 🔥',
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#fff5f0;font-family:'Inter',Arial,sans-serif;color:#201416;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:36px 0;background:#fff5f0;">
      <tr>
        <td align="center">
          <table role="presentation" width="620" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:20px;border:1px solid #f1d5c9;overflow:hidden;">
            <tr>
              <td style="padding:34px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(239,84,45,0.12);color:#ef542d;font-size:12px;font-weight:600;">Weekly Lineup</span>
                <h1 style="margin:24px 0 16px;font-size:26px;">Fresh plates drop every Wednesday</h1>
                <table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0 16px;margin:24px 0;">
                  <tr>
                    <td style="padding:18px;border-radius:18px;border:1px solid #f6dfd7;">
                      <table width="100%">
                        <tr>
                          <td width="28%">
                            <img src="[Dish Image 1]" alt="[Dish Name 1]" style="width:100%;border-radius:16px;display:block;"/>
                          </td>
                          <td style="padding-left:18px;vertical-align:top;">
                            <strong>[Dish Name 1]</strong>
                            <p style="margin:8px 0;color:#5f3d3d;">[Short Description 1]</p>
                            <div style="margin-top:12px;font-weight:600;color:#201416;">$[Price 1]</div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:18px;border-radius:18px;border:1px solid #f6dfd7;">
                      <table width="100%">
                        <tr>
                          <td width="28%">
                            <img src="[Dish Image 2]" alt="[Dish Name 2]" style="width:100%;border-radius:16px;display:block;"/>
                          </td>
                          <td style="padding-left:18px;vertical-align:top;">
                            <strong>[Dish Name 2]</strong>
                            <p style="margin:8px 0;color:#5f3d3d;">[Short Description 2]</p>
                            <div style="margin-top:12px;font-weight:600;color:#201416;">$[Price 2]</div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:18px;border-radius:18px;border:1px solid #f6dfd7;">
                      <table width="100%">
                        <tr>
                          <td width="28%">
                            <img src="[Dish Image 3]" alt="[Dish Name 3]" style="width:100%;border-radius:16px;display:block;"/>
                          </td>
                          <td style="padding-left:18px;vertical-align:top;">
                            <strong>[Dish Name 3]</strong>
                            <p style="margin:8px 0;color:#5f3d3d;">[Short Description 3]</p>
                            <div style="margin-top:12px;font-weight:600;color:#201416;">$[Price 3]</div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
                <div style="margin:24px 0;padding:20px;border-radius:18px;background:#fff1ea;border:1px solid #f1d5c9;">
                  <strong>Chef [Chef Name] says:</strong>
                  <p style="margin:12px 0;color:#5f3d3d;font-style:italic;">“[Chef Quote]”</p>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:16px;margin:24px 0;">
                  <a href="[Reservation URL]" style="flex:1;min-width:200px;text-align:center;padding:16px 0;border-radius:999px;background:#ef542d;color:#ffffff;font-weight:600;text-decoration:none;">Reserve a table</a>
                  <a href="[Delivery Link]" style="flex:1;min-width:200px;text-align:center;padding:16px 0;border-radius:999px;border:2px solid #ef542d;color:#ef542d;font-weight:600;text-decoration:none;">Order delivery</a>
                </div>
                <p style="margin:0;color:#5f3d3d;">Find us on <a href="[Delivery App Link 1]" style="color:#ef542d;text-decoration:none;">DoorDash</a> · <a href="[Delivery App Link 2]" style="color:#ef542d;text-decoration:none;">Uber Eats</a></p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: 'Midweek cravings? Try our new lineup at [Restaurant Name] — reserve or order now: [Specials Short Link]',
    best_send_time: 'Tuesday 11AM',
    recommended_segment: 'loyal_diners',
    expected_open_rate: '44%',
    difficulty: 'Beginner',
    channel: 'Both',
  },
  {
    id: 'restaurants-booking-confirmation',
    industry: 'Restaurants',
    category: 'Reservations',
    name: 'Table Booking Confirmation + Upsell',
    description: 'Confirm reservations, showcase add-ons, and provide policies.',
    tags: ['Reservation', 'Upsell', 'Hospitality'],
    goal_text: 'Confirm an upcoming reservation, inspire upgrades, and set expectations with add-on options and policies.',
    email_subject: 'Your table is confirmed — make it special 🍷',
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#f5f7fb;font-family:'Inter',Arial,sans-serif;color:#1c2330;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:36px 0;background:#f5f7fb;">
      <tr>
        <td align="center">
          <table role="presentation" width="620" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:20px;border:1px solid #dde3ee;overflow:hidden;">
            <tr>
              <td style="padding:34px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(223,68,84,0.12);color:#df4454;font-size:12px;font-weight:600;">Reservation Confirmed</span>
                <h1 style="margin:24px 0 16px;font-size:26px;">See you soon at [Restaurant Name]</h1>
                <div style="margin:20px 0;padding:20px;border-radius:18px;background:#f8f9fc;border:1px solid #e3e8f5;">
                  <strong style="font-size:16px;">Your reservation</strong>
                  <p style="margin:12px 0 0;line-height:1.6;">Date: <strong>[Reservation Date]</strong><br/>Time: <strong>[Reservation Time]</strong><br/>Party size: <strong>[Party Size]</strong><br/>Location: <strong>[Restaurant Address]</strong></p>
                </div>
                <h2 style="margin:24px 0 12px;font-size:20px;">Elevate the experience</h2>
                <table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0 12px;">
                  <tr>
                    <td style="padding:16px;border-radius:16px;border:1px solid #f1d4d8;background:rgba(223,68,84,0.08);">
                      <strong>Wine Pairing</strong>
                      <p style="margin:8px 0 0;color:#5f6575;">Sommelier-curated pairings starting at $45 per guest.</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:16px;border-radius:16px;border:1px solid #f1d4d8;background:rgba(223,68,84,0.08);">
                      <strong>Celebration Dessert</strong>
                      <p style="margin:8px 0 0;color:#5f6575;">Personalized cake or plated trio with candle service.</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:16px;border-radius:16px;border:1px solid #f1d4d8;background:rgba(223,68,84,0.08);">
                      <strong>Private Dining Upgrade</strong>
                      <p style="margin:8px 0 0;color:#5f6575;">Reserve our glasshouse room for intimate gatherings of up to 14.</p>
                    </td>
                  </tr>
                </table>
                <div style="margin:26px 0;padding:20px;border-radius:18px;background:#1c2330;color:#ffffff;">
                  <strong>Menu preview</strong>
                  <p style="margin:12px 0 0;line-height:1.6;">Explore the tasting menu and seasonal specials ahead of time.</p>
                  <a href="[Menu URL]" style="display:inline-block;margin-top:12px;padding:14px 28px;border-radius:999px;background:#df4454;color:#ffffff;font-weight:600;text-decoration:none;">View menu</a>
                </div>
                <p style="margin:0 0 16px;line-height:1.6;">Need to adjust plans? Call us at <a href="tel:[Restaurant Phone]" style="color:#df4454;text-decoration:none;">[Restaurant Phone]</a> or reply to this email at least 12 hours in advance.</p>
                <p style="margin:0;font-size:12px;color:#5f6575;">Cancellation policy: A $25 per guest fee applies for no-shows or cancellations within 6 hours. Dress code: polished casual.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: 'Hi [First Name], your [Restaurant Name] table is set for [Reservation Date] at [Reservation Time]. Reply to add wine pairing or call [Restaurant Phone] for changes.',
    best_send_time: '2 days before reservation',
    recommended_segment: 'upcoming_reservations',
    expected_open_rate: '68%',
    difficulty: 'Beginner',
    channel: 'Both',
  },
  {
    id: 'manufacturing-safety-update',
    industry: 'Manufacturing',
    category: 'Compliance',
    name: 'Safety Compliance Update',
    description: 'Communicate new safety standards with summary table, training CTA, and legal footer.',
    tags: ['Compliance', 'Safety', 'Training'],
    goal_text: 'Communicate updated safety compliance requirements to construction site managers with actionable next steps and training signup.',
    email_subject: 'Important: Updated safety compliance requirements for [Year]',
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#161616;font-family:'Inter',Arial,sans-serif;color:#f5f5f5;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:40px 0;background:#161616;">
      <tr>
        <td align="center">
          <table role="presentation" width="680" cellspacing="0" cellpadding="0" style="background:#1f1f1f;border-radius:22px;border:1px solid rgba(255,139,57,0.3);overflow:hidden;">
            <tr>
              <td style="padding:40px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(255,139,57,0.16);color:#ff8b39;font-size:12px;font-weight:600;">Compliance Brief</span>
                <h1 style="margin:24px 0 16px;font-size:26px;">Action required: new safety standards for [Year]</h1>
                <p style="margin:0 0 16px;line-height:1.6;color:#d9d9d9;">The Occupational Safety &amp; Health updates for [Year] introduce new reporting and PPE requirements. Review the summary below and register your crews for mandatory workshops.</p>
                <table width="100%" cellspacing="0" cellpadding="0" style="margin:24px 0;border-collapse:collapse;">
                  <tr>
                    <th style="padding:14px;text-align:left;background:#262626;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#bfbfbf;">Change</th>
                    <th style="padding:14px;text-align:left;background:#262626;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#bfbfbf;">Summary</th>
                  </tr>
                  <tr>
                    <td style="padding:14px;border-bottom:1px solid rgba(255,255,255,0.05);">Incident reporting</td>
                    <td style="padding:14px;border-bottom:1px solid rgba(255,255,255,0.05);">Report near-miss events within 24 hours via the digital log.</td>
                  </tr>
                  <tr>
                    <td style="padding:14px;border-bottom:1px solid rgba(255,255,255,0.05);">PPE standards</td>
                    <td style="padding:14px;border-bottom:1px solid rgba(255,255,255,0.05);">Reinforced fall protection harness for elevation work above 6 ft.</td>
                  </tr>
                  <tr>
                    <td style="padding:14px;">Training cadence</td>
                    <td style="padding:14px;">Quarterly toolbox talks documented with crew sign-in sheets.</td>
                  </tr>
                </table>
                <div style="margin:26px 0;padding:22px;border-radius:18px;background:#262626;border:1px solid rgba(255,255,255,0.05);">
                  <strong>Next steps for site managers</strong>
                  <ol style="margin:12px 0 0;padding-left:20px;line-height:1.6;color:#d9d9d9;">
                    <li>Distribute the updated compliance handbook by [Distribution Deadline].</li>
                    <li>Register crews for mandatory workshop by [Workshop Deadline].</li>
                    <li>Upload revised safety checklists to the project portal.</li>
                  </ol>
                </div>
                <a href="[Training Registration URL]" style="display:inline-block;padding:16px 34px;border-radius:999px;background:linear-gradient(120deg,#ff8b39,#ff6f21);color:#1f1f1f;font-weight:600;text-decoration:none;">Reserve training seats</a>
                <p style="margin:26px 0 0;font-size:12px;color:#999999;">Need clarification? Contact Compliance at <a href="mailto:[Compliance Email]" style="color:#ff8b39;text-decoration:none;">[Compliance Email]</a> or call <a href="tel:[Compliance Phone]" style="color:#ff8b39;text-decoration:none;">[Compliance Phone]</a>.</p>
                <p style="margin:18px 0 0;font-size:11px;color:#777777;">This notice summarizes regulatory changes. Refer to the official OSHA bulletin and legal counsel for full requirements.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: '[Company Name] Safety: New [Year] compliance standards in effect. Review summary + register crews: [Compliance Short Link]',
    best_send_time: 'Wednesday 7AM',
    recommended_segment: 'site_managers_active',
    expected_open_rate: '45%',
    difficulty: 'Advanced',
    channel: 'Both',
  },
  {
    id: 'manufacturing-maintenance-renewal',
    industry: 'Manufacturing',
    category: 'Contracts',
    name: 'Maintenance Contract Renewal (B2B)',
    description: 'Remind clients of service contract expiry with coverage checklist and savings.',
    tags: ['Renewal', 'Maintenance', 'B2B'],
    goal_text: 'Prompt clients 60 days before maintenance contract expiry with coverage summary, downtime calculator, and renewal incentive.',
    email_subject: 'Your maintenance contract expires [Date] — renew & save 15%',
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#0f1b21;font-family:'Inter',Arial,sans-serif;color:#f1f5f7;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:38px 0;background:#0f1b21;">
      <tr>
        <td align="center">
          <table role="presentation" width="660" cellspacing="0" cellpadding="0" style="background:#142530;border-radius:22px;border:1px solid rgba(255,161,84,0.28);overflow:hidden;">
            <tr>
              <td style="padding:38px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(255,161,84,0.18);color:#ffa154;font-size:12px;font-weight:600;">Renewal Window</span>
                <h1 style="margin:24px 0 16px;font-size:26px;">Protect uptime for another year</h1>
                <p style="margin:0 0 16px;line-height:1.6;color:#dce3e8;">Your service contract for <strong>[Equipment Name]</strong> ends on <strong>[Expiry Date]</strong>. Renew by <strong>[Early Renewal Date]</strong> to secure a 15% discount.</p>
                <div style="margin:24px 0;padding:22px;border-radius:18px;background:#0f1b21;border:1px solid rgba(255,255,255,0.06);">
                  <strong>Contract coverage recap</strong>
                  <ul style="margin:12px 0 0;padding-left:20px;line-height:1.6;color:#dce3e8;">
                    <li>24/7 priority dispatch with 4-hour on-site SLA</li>
                    <li>Preventive inspections every [Inspection Frequency]</li>
                    <li>OEM-certified replacement parts included</li>
                  </ul>
                </div>
                <table width="100%" cellspacing="0" cellpadding="0" style="margin:24px 0;border-collapse:separate;border-spacing:0 12px;">
                  <tr>
                    <td style="padding:18px;border-radius:16px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);">
                      <strong>Downtime cost calculator</strong>
                      <p style="margin:10px 0 0;color:#bec8cf;">Each hour offline averages $[Downtime Cost]. A single outage can exceed the annual contract investment.</p>
                    </td>
                  </tr>
                </table>
                <div style="padding:22px;border-radius:18px;background:#1a3340;border:1px solid rgba(255,255,255,0.05);">
                  <strong>Your account manager</strong>
                  <p style="margin:10px 0 0;line-height:1.6;">[Account Manager Name]<br/>Direct: <a href="tel:[Account Manager Phone]" style="color:#ffa154;text-decoration:none;">[Account Manager Phone]</a><br/>Email: <a href="mailto:[Account Manager Email]" style="color:#ffa154;text-decoration:none;">[Account Manager Email]</a></p>
                </div>
                <div style="margin:24px 0;display:flex;flex-wrap:wrap;gap:16px;">
                  <a href="[Renewal Link]" style="flex:1;min-width:200px;text-align:center;padding:16px 0;border-radius:999px;background:linear-gradient(120deg,#ffa154,#ff7b3d);color:#142530;font-weight:600;text-decoration:none;">Renew contract</a>
                  <a href="[Meeting Link]" style="flex:1;min-width:200px;text-align:center;padding:16px 0;border-radius:999px;border:2px solid #ffa154;color:#ffa154;font-weight:600;text-decoration:none;">Schedule review</a>
                </div>
                <p style="margin:24px 0 0;font-size:12px;color:#9ba7ae;">After [Expiry Date], coverage lapses and standard rates apply. Renewal discount valid through [Early Renewal Date].</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: '[Supplier Name]: Maintenance contract for [Equipment Name] ends [Expiry Date]. Renew by [Early Renewal Date] & save 15%: [Renewal Short Link]',
    best_send_time: 'Monday 9AM',
    recommended_segment: 'contracts_expiring_60d',
    expected_open_rate: '42%',
    difficulty: 'Intermediate',
    channel: 'Both',
  },
  {
    id: 'manufacturing-product-launch',
    industry: 'Manufacturing',
    category: 'Product',
    name: 'New Product Line Launch (B2B)',
    description: 'Announce industrial product line with technical specs, certifications, and rep CTA.',
    tags: ['Product Launch', 'B2B', 'Industrial'],
    goal_text: 'Announce a new manufacturing product line to wholesale buyers with specs, certifications, and request-a-sample CTA.',
    email_subject: 'Introducing [Product Line] — built for your toughest jobs',
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#10141c;font-family:'Inter',Arial,sans-serif;color:#f4f6f9;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:38px 0;background:#10141c;">
      <tr>
        <td align="center">
          <table role="presentation" width="680" cellspacing="0" cellpadding="0" style="background:#161c26;border-radius:22px;border:1px solid rgba(255,145,64,0.28);overflow:hidden;">
            <tr>
              <td style="padding:40px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(255,145,64,0.16);color:#ff9140;font-size:12px;font-weight:600;">Product Bulletin</span>
                <h1 style="margin:26px 0 16px;font-size:28px;">Meet the new [Product Line]</h1>
                <p style="margin:0 0 16px;line-height:1.6;color:#d8dee9;">Engineered for high-load industrial environments, [Product Line] delivers the durability and compliance your teams require.</p>
                <table width="100%" cellspacing="0" cellpadding="0" style="margin:24px 0;border-collapse:collapse;background:#121822;border-radius:18px;">
                  <tr>
                    <th style="padding:16px;text-align:left;border-bottom:1px solid rgba(255,255,255,0.05);font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#8892a6;">Specification</th>
                    <th style="padding:16px;text-align:left;border-bottom:1px solid rgba(255,255,255,0.05);font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#8892a6;">Value</th>
                  </tr>
                  <tr>
                    <td style="padding:16px;border-bottom:1px solid rgba(255,255,255,0.05);">Load capacity</td>
                    <td style="padding:16px;border-bottom:1px solid rgba(255,255,255,0.05);">[Load Capacity] lbs</td>
                  </tr>
                  <tr>
                    <td style="padding:16px;border-bottom:1px solid rgba(255,255,255,0.05);">Material</td>
                    <td style="padding:16px;border-bottom:1px solid rgba(255,255,255,0.05);">[Material Composition]</td>
                  </tr>
                  <tr>
                    <td style="padding:16px;">Certifications</td>
                    <td style="padding:16px;">[Certification List]</td>
                  </tr>
                </table>
                <div style="margin:26px 0;padding:22px;border-radius:18px;background:rgba(255,145,64,0.08);border:1px solid rgba(255,145,64,0.2);">
                  <strong>Volume pricing tiers</strong>
                  <ul style="margin:12px 0 0;padding-left:20px;line-height:1.6;color:#d8dee9;">
                    <li>Tier 1 · 100-249 units — [Price Tier 1]</li>
                    <li>Tier 2 · 250-499 units — [Price Tier 2]</li>
                    <li>Tier 3 · 500+ units — [Price Tier 3]</li>
                  </ul>
                </div>
                <div style="padding:22px;border-radius:18px;background:#1c2430;border:1px solid rgba(255,255,255,0.05);">
                  <strong>Talk with your rep</strong>
                  <p style="margin:10px 0 0;line-height:1.6;">[Rep Name], Regional Account Director<br/>Direct: <a href="tel:[Rep Phone]" style="color:#ff9140;text-decoration:none;">[Rep Phone]</a> · Email: <a href="mailto:[Rep Email]" style="color:#ff9140;text-decoration:none;">[Rep Email]</a></p>
                </div>
                <a href="[Sample Request URL]" style="display:inline-block;margin-top:26px;padding:16px 34px;border-radius:999px;background:linear-gradient(120deg,#ff9140,#ff6f3d);color:#10141c;font-weight:600;text-decoration:none;">Request a sample kit</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: '[Supplier Name]: New [Product Line] now shipping. Reply SAMPLE for kits or call [Rep Phone] to discuss volume pricing.',
    best_send_time: 'Tuesday 8AM',
    recommended_segment: 'wholesale_buyers_active',
    expected_open_rate: '38%',
    difficulty: 'Intermediate',
    channel: 'Both',
  },
  {
    id: 'utilities-plan-renewal',
    industry: 'Utilities',
    category: 'Retention',
    name: 'Annual Plan Renewal Reminder',
    description: 'Remind customers 30 days before contract renewal with comparison table and upgrade paths.',
    tags: ['Renewal', 'Retention', 'Upsell'],
    goal_text: 'Remind customers their energy plan renews in 30 days, summarize benefits, and encourage early renewal with upgrade options.',
    email_subject: 'Your plan renews in 30 days — lock in your rate now',
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#f2f6f4;font-family:'Inter',Arial,sans-serif;color:#142822;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:38px 0;background:#f2f6f4;">
      <tr>
        <td align="center">
          <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:22px;border:1px solid #d8e6de;overflow:hidden;">
            <tr>
              <td style="padding:36px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(26,128,96,0.12);color:#1a8060;font-size:12px;font-weight:600;">Renewal Reminder</span>
                <h1 style="margin:24px 0 16px;font-size:26px;color:#142822;">Secure your plan before rates change</h1>
                <p style="margin:0 0 16px;line-height:1.6;">Hi [First Name], your [Plan Name] plan renews on <strong>[Renewal Date]</strong>. Renew now to lock in pricing — or explore upgrades with additional perks.</p>
                <table width="100%" cellspacing="0" cellpadding="0" style="margin:24px 0;border-collapse:collapse;">
                  <tr>
                    <th style="padding:14px;text-align:left;background:rgba(20,40,34,0.06);font-size:12px;text-transform:uppercase;letter-spacing:0.08em;">Feature</th>
                    <th style="padding:14px;text-align:left;background:rgba(20,40,34,0.06);font-size:12px;text-transform:uppercase;letter-spacing:0.08em;">Current Plan</th>
                    <th style="padding:14px;text-align:left;background:rgba(20,40,34,0.06);font-size:12px;text-transform:uppercase;letter-spacing:0.08em;">Upgrade+</th>
                  </tr>
                  <tr>
                    <td style="padding:14px;border-bottom:1px solid #e3efe8;">Rate guarantee</td>
                    <td style="padding:14px;border-bottom:1px solid #e3efe8;">12 months fixed</td>
                    <td style="padding:14px;border-bottom:1px solid #e3efe8;">24 months fixed</td>
                  </tr>
                  <tr>
                    <td style="padding:14px;border-bottom:1px solid #e3efe8;">Green energy mix</td>
                    <td style="padding:14px;border-bottom:1px solid #e3efe8;">35%</td>
                    <td style="padding:14px;border-bottom:1px solid #e3efe8;">80% + REC credits</td>
                  </tr>
                  <tr>
                    <td style="padding:14px;">Monthly rate</td>
                    <td style="padding:14px;">$[Current Rate]</td>
                    <td style="padding:14px;">$[Upgrade Rate]</td>
                  </tr>
                </table>
                <div style="padding:20px;border-radius:18px;background:rgba(26,128,96,0.08);border:1px solid rgba(26,128,96,0.18);">
                  <strong>Stay ahead of increases</strong>
                  <p style="margin:10px 0 0;line-height:1.6;">Locking in your plan now shields you from projected market swing of [Projected Increase]% over the next year.</p>
                </div>
                <div style="margin:26px 0;padding:20px;border-radius:18px;background:#142822;color:#ffffff;">
                  <strong>Compare what competitors charge</strong>
                  <p style="margin:10px 0 0;line-height:1.6;">Average competitor fixed rate: $[Competitor Rate]. Switching takes 10 minutes and we handle the paperwork.</p>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:16px;margin:24px 0;">
                  <a href="[Renewal URL]" style="flex:1;min-width:200px;text-align:center;padding:16px 0;border-radius:999px;background:#1a8060;color:#ffffff;font-weight:600;text-decoration:none;">Renew my plan</a>
                  <a href="[Upgrade URL]" style="flex:1;min-width:200px;text-align:center;padding:16px 0;border-radius:999px;border:2px solid #1a8060;color:#1a8060;font-weight:600;text-decoration:none;">Explore upgrades</a>
                </div>
                <p style="margin:24px 0 0;font-size:12px;color:#5a746a;">Auto-renew applies if no action is taken by [Renewal Date]. Need help? Call <a href="tel:[Support Number]" style="color:#1a8060;text-decoration:none;">[Support Number]</a>.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: '[Utility Name]: Your [Plan Name] renews [Renewal Date]. Renew now to lock rates or upgrade plans: [Renewal Short Link]',
    best_send_time: 'Thursday 2PM',
    recommended_segment: 'contracts_renew_30d',
    expected_open_rate: '47%',
    difficulty: 'Beginner',
    channel: 'Both',
  },
  {
    id: 'utilities-outage-apology',
    industry: 'Utilities',
    category: 'Service',
    name: 'Outage Notification & Apology',
    description: 'Address recent outage with transparent timeline, credit, and support resources.',
    tags: ['Outage', 'Customer Care', 'Credit'],
    goal_text: 'Restore trust after an outage by sharing a timeline, offering bill credit, and reinforcing infrastructure investments.',
    email_subject: "We're sorry for the outage — here's a credit on us",
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#f7f9fb;font-family:'Inter',Arial,sans-serif;color:#1a2734;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:40px 0;background:#f7f9fb;">
      <tr>
        <td align="center">
          <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:22px;border:1px solid #dbe5ef;overflow:hidden;">
            <tr>
              <td style="padding:36px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(0,136,204,0.12);color:#0088cc;font-size:12px;font-weight:600;">Service Update</span>
                <h1 style="margin:24px 0 16px;font-size:26px;color:#1a2734;">We owe you an update — and a thank you</h1>
                <p style="margin:0 0 16px;line-height:1.6;">[First Name], on [Outage Date] your neighborhood experienced a service interruption from [Start Time] to [End Time]. We know reliability matters, and we are sorry for the disruption.</p>
                <div style="margin:24px 0;padding:20px;border-radius:18px;background:rgba(0,136,204,0.06);border:1px solid rgba(0,136,204,0.18);">
                  <strong>$10 bill credit already applied</strong>
                  <p style="margin:10px 0 0;line-height:1.6;">You will see the credit on your next statement ending [Billing Cycle End]. No action needed.</p>
                </div>
                <table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0 12px;margin:24px 0;">
                  <tr>
                    <td style="padding:16px;border-radius:14px;border:1px solid #e6edf4;">
                      <strong>What happened</strong>
                      <p style="margin:8px 0 0;color:#4e5d6a;">A damaged transformer required emergency repairs and safety inspections.</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:16px;border-radius:14px;border:1px solid #e6edf4;">
                      <strong>How we responded</strong>
                      <p style="margin:8px 0 0;color:#4e5d6a;">Crews were dispatched within 22 minutes, power was restored in phases, and system checks confirmed stability.</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:16px;border-radius:14px;border:1px solid #e6edf4;">
                      <strong>Investing ahead</strong>
                      <p style="margin:8px 0 0;color:#4e5d6a;">We are upgrading equipment in [Neighborhood] this summer and accelerating tree trimming to prevent repeats.</p>
                    </td>
                  </tr>
                </table>
                <div style="padding:20px;border-radius:18px;background:#1a2734;color:#ffffff;">
                  <strong>Need help now?</strong>
                  <p style="margin:10px 0 0;line-height:1.6;">Our support team is available 24/7 at <a href="tel:[Support Number]" style="color:#5fc2ff;text-decoration:none;">[Support Number]</a>. You can also text OUTAGE to [SMS Number] for live updates.</p>
                </div>
                <p style="margin:24px 0 0;line-height:1.6;">Thank you for your patience while we made things right. We are committed to delivering resilient service you can depend on.</p>
                <p style="margin:24px 0 0;font-size:12px;color:#5f6d7a;">— The [Utility Name] Reliability Team</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: '[Utility Name]: We applied a $10 credit for the [Outage Date] outage. Thanks for your patience. Questions? Call [Support Number] anytime.',
    best_send_time: 'Within 24h of restoration',
    recommended_segment: 'affected_outage_customers',
    expected_open_rate: '63%',
    difficulty: 'Beginner',
    channel: 'Both',
  },
  {
    id: 'utilities-smart-energy-report',
    industry: 'Utilities',
    category: 'Insights',
    name: 'Smart Energy Savings Report',
    description: 'Monthly usage summary with comparison, savings tips, and smart thermostat upsell.',
    tags: ['Usage Report', 'Energy Efficiency', 'Upsell'],
    goal_text: 'Deliver a monthly energy usage report with personalized tips, comparisons, and an upsell to smart energy products.',
    email_subject: 'Your [Month] energy report — you saved [X]% vs last month',
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#0f2418;font-family:'Inter',Arial,sans-serif;color:#e9fff2;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:40px 0;background:#0f2418;">
      <tr>
        <td align="center">
          <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="background:linear-gradient(135deg,#13402b,#0d2b1c);border-radius:22px;border:1px solid rgba(0,180,110,0.32);overflow:hidden;">
            <tr>
              <td style="padding:38px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(0,200,125,0.18);color:#78ffc5;font-size:12px;font-weight:600;">Monthly Insight</span>
                <h1 style="margin:24px 0 16px;font-size:26px;color:#e9fff2;">Your energy performance in [Month]</h1>
                <p style="margin:0 0 16px;line-height:1.6;">Great news, [First Name]! You used <strong>[Usage This Month] kWh</strong>, saving <strong>[X]% vs last month</strong>. Here is how that compares and ways to keep the momentum going.</p>
                <table width="100%" cellspacing="0" cellpadding="0" style="margin:24px 0;border-collapse:collapse;">
                  <tr>
                    <th style="padding:14px;text-align:left;background:rgba(233,255,242,0.08);font-size:12px;text-transform:uppercase;letter-spacing:0.08em;">Metric</th>
                    <th style="padding:14px;text-align:left;background:rgba(233,255,242,0.08);font-size:12px;text-transform:uppercase;letter-spacing:0.08em;">You</th>
                    <th style="padding:14px;text-align:left;background:rgba(233,255,242,0.08);font-size:12px;text-transform:uppercase;letter-spacing:0.08em;">Neighborhood Avg</th>
                  </tr>
                  <tr>
                    <td style="padding:14px;border-bottom:1px solid rgba(233,255,242,0.12);">Energy usage (kWh)</td>
                    <td style="padding:14px;border-bottom:1px solid rgba(233,255,242,0.12);">[Usage This Month]</td>
                    <td style="padding:14px;border-bottom:1px solid rgba(233,255,242,0.12);">[Usage Neighborhood]</td>
                  </tr>
                  <tr>
                    <td style="padding:14px;border-bottom:1px solid rgba(233,255,242,0.12);">Average daily cost</td>
                    <td style="padding:14px;border-bottom:1px solid rgba(233,255,242,0.12);">$[Daily Cost]</td>
                    <td style="padding:14px;border-bottom:1px solid rgba(233,255,242,0.12);">$[Daily Cost Neighborhood]</td>
                  </tr>
                  <tr>
                    <td style="padding:14px;">Peak usage window</td>
                    <td style="padding:14px;">[Peak Time Range]</td>
                    <td style="padding:14px;">[Neighborhood Peak]</td>
                  </tr>
                </table>
                <div style="margin:28px 0;padding:22px;border-radius:18px;background:rgba(0,200,125,0.1);border:1px solid rgba(0,200,125,0.24);color:#d3ffe6;">
                  <strong>3 smart savings ideas for [First Name]</strong>
                  <ol style="margin:12px 0 0;padding-left:20px;line-height:1.6;">
                    <li>Shift laundry to after 8PM to avoid peak pricing.</li>
                    <li>Set thermostat to [Recommended Temp]° when away to cut idle usage.</li>
                    <li>Enable appliance insights in the app to catch energy spikes.</li>
                  </ol>
                </div>
                <div style="padding:24px;border-radius:18px;background:#0a1d14;border:1px solid rgba(233,255,242,0.08);">
                  <table width="100%">
                    <tr>
                      <td width="65%">
                        <strong>Upgrade to the SmartComfort Thermostat</strong>
                        <p style="margin:10px 0 0;line-height:1.6;color:#bedecb;">Save up to 23% annually with adaptive schedules, occupancy sensing, and mobile control.</p>
                      </td>
                      <td style="text-align:right;vertical-align:middle;">
                        <a href="[Upsell URL]" style="display:inline-block;padding:14px 28px;border-radius:999px;background:linear-gradient(120deg,#78ffc5,#26d69a);color:#053824;font-weight:600;text-decoration:none;">See upgrade</a>
                      </td>
                    </tr>
                  </table>
                </div>
                <p style="margin:26px 0 0;font-size:12px;color:#a2c7b8;">Track your usage anytime in the <a href="[Portal URL]" style="color:#78ffc5;text-decoration:none;">Energy Insights Portal</a>.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: '[Utility Name]: Your [Month] energy report is ready — down [X]% vs last month! View insights + tips: [Report Short Link]',
    best_send_time: 'Monday 8AM',
    recommended_segment: 'residential_active',
    expected_open_rate: '51%',
    difficulty: 'Intermediate',
    channel: 'Both',
  },
  {
    id: 'retail-winback-lapsed',
    industry: 'Retail',
    category: 'Reactivation',
    name: 'Win-Back Lapsed Customer',
    description: 'Re-engage 120-day inactive shoppers with new arrivals overview and comeback incentive.',
    tags: ['Win-back', 'Promo', 'Lapsed'],
    goal_text: 'Reactivate customers who have not purchased in 120 days by highlighting new collections, social proof, and an irresistible comeback offer.',
    email_subject: "It's been a while — we have something for you",
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#f4f7f9;font-family:'Inter',Arial,sans-serif;color:#162533;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:38px 0;background:#f4f7f9;">
      <tr>
        <td align="center">
          <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:22px;border:1px solid #dfe7ef;overflow:hidden;">
            <tr>
              <td style="padding:36px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(118,74,255,0.12);color:#6c4dff;font-size:12px;font-weight:600;">We Miss You</span>
                <h1 style="margin:24px 0 16px;font-size:26px;color:#162533;">Rediscover what’s new at [Store Name]</h1>
                <p style="margin:0 0 16px;line-height:1.6;">It has been a minute, [First Name]. Since your last visit, we have added over <strong>200 new arrivals</strong> and curated collections we think you will love.</p>
                <div style="margin:26px 0;padding:20px;border-radius:18px;background:rgba(108,77,255,0.08);border:1px solid rgba(108,77,255,0.18);">
                  <strong>Comeback gift: 15% off</strong>
                  <p style="margin:10px 0 0;line-height:1.6;">Use code <strong>WELCOME15</strong> on your next purchase before [Expiration Date].</p>
                </div>
                <table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0 16px;margin:24px 0;">
                  <tr>
                    <td style="padding:18px;border-radius:16px;border:1px solid #eef2f6;">
                      <strong>Fresh arrivals</strong>
                      <p style="margin:8px 0 0;color:#5a6a78;">New-season essentials plus capsule wardrobe staples.</p>
                    </td>
                    <td style="padding:18px;border-radius:16px;border:1px solid #eef2f6;">
                      <strong>Community favorites</strong>
                      <p style="margin:8px 0 0;color:#5a6a78;">Top-rated pieces with 4.8★ average reviews.</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:18px;border-radius:16px;border:1px solid #eef2f6;">
                      <strong>Seasonal deals</strong>
                      <p style="margin:8px 0 0;color:#5a6a78;">Limited drops with up to 30% off for email insiders.</p>
                    </td>
                    <td style="padding:18px;border-radius:16px;border:1px solid #eef2f6;">
                      <strong>Exclusive collabs</strong>
                      <p style="margin:8px 0 0;color:#5a6a78;">Designs created with [Partner Brand] and more.</p>
                    </td>
                  </tr>
                </table>
                <div style="padding:20px;border-radius:18px;background:#162533;color:#ffffff;">
                  <strong>What customers say</strong>
                  <p style="margin:12px 0 0;font-style:italic;">“[Testimonial Snippet]” — [Customer Name]</p>
                </div>
                <a href="[Reactivation URL]" style="display:inline-block;margin-top:24px;padding:16px 34px;border-radius:999px;background:#6c4dff;color:#ffffff;font-weight:600;text-decoration:none;">Shop new arrivals</a>
                <p style="margin:26px 0 0;font-size:12px;color:#5a6a78;">Prefer fewer emails? Update your preferences <a href="[Preference Center URL]" style="color:#6c4dff;text-decoration:none;">here</a>.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: 'We miss you at [Store Name], [First Name]! Use WELCOME15 for 15% off by [Expiration Date] on 200+ new arrivals: [Reactivation Short Link]',
    best_send_time: 'Tuesday 4PM',
    recommended_segment: 'lapsed_120d',
    expected_open_rate: '36%',
    difficulty: 'Beginner',
    channel: 'Both',
  },
  {
    id: 'retail-post-purchase-cross-sell',
    industry: 'Retail',
    category: 'Retention',
    name: 'Post-Purchase Cross-sell',
    description: 'Recommend complementary items after purchase with loyalty reminder.',
    tags: ['Cross-sell', 'Loyalty', 'Post-Purchase'],
    goal_text: 'Delight customers seven days after purchase with tailored cross-sell recommendations, loyalty reminders, and review prompt.',
    email_subject: 'Complete the look — picked just for you',
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#fbf8f3;font-family:'Inter',Arial,sans-serif;color:#211d29;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:40px 0;background:#fbf8f3;">
      <tr>
        <td align="center">
          <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:22px;border:1px solid #f0e4d6;overflow:hidden;">
            <tr>
              <td style="padding:36px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(234,150,83,0.12);color:#e4873e;font-size:12px;font-weight:600;">Style Concierge</span>
                <h1 style="margin:24px 0 16px;font-size:26px;color:#211d29;">Loved your [Product Purchased]? Try these next.</h1>
                <p style="margin:0 0 16px;line-height:1.6;">Hi [First Name], thanks for choosing [Store Name]! Here are pieces that pair perfectly with your recent purchase of <strong>[Product Purchased]</strong>.</p>
                <table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0 16px;margin:24px 0;">
                  <tr>
                    <td style="padding:18px;border-radius:18px;border:1px solid #f0e4d6;">
                      <table width="100%">
                        <tr>
                          <td width="30%">
                            <img src="[Recommended Image 1]" alt="[Recommended Product 1]" style="width:100%;border-radius:14px;display:block;"/>
                          </td>
                          <td style="padding-left:18px;vertical-align:top;">
                            <strong>[Recommended Product 1]</strong>
                            <p style="margin:8px 0 0;color:#655a72;">Why we love it: [Benefit Statement 1].</p>
                            <p style="margin:12px 0 0;font-weight:600;color:#211d29;">[Price 1] · Earns [Points 1] points</p>
                          </td>
                          <td style="text-align:right;vertical-align:middle;">
                            <a href="[Product URL 1]" style="display:inline-block;padding:12px 24px;border-radius:999px;background:#211d29;color:#ffffff;font-weight:600;text-decoration:none;">Shop</a>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:18px;border-radius:18px;border:1px solid #f0e4d6;">
                      <table width="100%">
                        <tr>
                          <td width="30%">
                            <img src="[Recommended Image 2]" alt="[Recommended Product 2]" style="width:100%;border-radius:14px;display:block;"/>
                          </td>
                          <td style="padding-left:18px;vertical-align:top;">
                            <strong>[Recommended Product 2]</strong>
                            <p style="margin:8px 0 0;color:#655a72;">Pairs well with [Product Purchased] for [Use Case].</p>
                            <p style="margin:12px 0 0;font-weight:600;color:#211d29;">[Price 2] · Earns [Points 2] points</p>
                          </td>
                          <td style="text-align:right;vertical-align:middle;">
                            <a href="[Product URL 2]" style="display:inline-block;padding:12px 24px;border-radius:999px;background:#211d29;color:#ffffff;font-weight:600;text-decoration:none;">Shop</a>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:18px;border-radius:18px;border:1px solid #f0e4d6;">
                      <table width="100%">
                        <tr>
                          <td width="30%">
                            <img src="[Recommended Image 3]" alt="[Recommended Product 3]" style="width:100%;border-radius:14px;display:block;"/>
                          </td>
                          <td style="padding-left:18px;vertical-align:top;">
                            <strong>[Recommended Product 3]</strong>
                            <p style="margin:8px 0 0;color:#655a72;">Complete the look with this favorite from our stylists.</p>
                            <p style="margin:12px 0 0;font-weight:600;color:#211d29;">[Price 3] · Earns [Points 3] points</p>
                          </td>
                          <td style="text-align:right;vertical-align:middle;">
                            <a href="[Product URL 3]" style="display:inline-block;padding:12px 24px;border-radius:999px;background:#211d29;color:#ffffff;font-weight:600;text-decoration:none;">Shop</a>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
                <div style="padding:22px;border-radius:18px;background:rgba(33,29,41,0.08);border:1px solid rgba(33,29,41,0.12);">
                  <strong>Keep earning rewards</strong>
                  <p style="margin:12px 0 0;color:#655a72;">Your points balance: <strong>[Points Balance]</strong>. Refer a friend for 200 bonus points.</p>
                </div>
                <p style="margin:26px 0 0;color:#655a72;">Loved your purchase? Leave a quick review and help the community decide: <a href="[Review URL]" style="color:#e4873e;text-decoration:none;">Share feedback</a></p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: 'Thanks for shopping [Store Name], [First Name]! See picks curated for your [Product Purchased]: [Cross-sell Short Link]',
    best_send_time: 'Wednesday 5PM',
    recommended_segment: 'recent_purchase_7d',
    expected_open_rate: '48%',
    difficulty: 'Beginner',
    channel: 'Both',
  },
  {
    id: 'retail-vip-early-access',
    industry: 'Retail',
    category: 'VIP',
    name: 'VIP Early Access Sale',
    description: 'Give top spenders early access with premium tone, categories, and countdown.',
    tags: ['VIP', 'Exclusive', 'Sale'],
    goal_text: 'Grant top 20% spenders a 24-hour head start for the upcoming sale, reinforcing exclusivity and driving early revenue.',
    email_subject: 'VIP Early Access: Sale starts for you TOMORROW 🔑',
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#0f0b18;font-family:'Inter',Arial,sans-serif;color:#f6f3ff;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:38px 0;background:#0f0b18;">
      <tr>
        <td align="center">
          <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="background:linear-gradient(135deg,#1c1234,#0f0a1c);border-radius:22px;border:1px solid rgba(164,109,255,0.35);overflow:hidden;">
            <tr>
              <td style="padding:40px;">
                <span style="display:inline-block;padding:8px 18px;border-radius:999px;background:rgba(164,109,255,0.18);color:#caaaFF;font-size:12px;font-weight:600;">VIP Exclusive</span>
                <h1 style="margin:26px 0 16px;font-size:28px;color:#ffffff;">Your early access portal opens tomorrow</h1>
                <p style="margin:0 0 18px;line-height:1.6;color:#e6dcff;">As one of our top clients, you unlock a private 24-hour window before the sale goes public. Inventory is limited, and this link is just for you.</p>
                <div style="margin:28px 0;padding:24px;border-radius:18px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);">
                  <div style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#caaaFF;font-weight:600;">Opens</div>
                  <div style="margin:8px 0 0;font-size:24px;font-weight:600;">[Launch Date] at 12:00 PM</div>
                  <p style="margin:14px 0 0;color:#e6dcff;">The countdown is live below — be ready when the timer hits zero.</p>
                  <div style="margin-top:18px;background:#1e1534;border-radius:16px;padding:24px;text-align:center;">
                    <div style="font-size:32px;font-weight:700;letter-spacing:0.08em;color:#f6f3ff;">[Countdown Timer Placeholder]</div>
                    <div style="margin-top:12px;font-size:12px;color:#a995ff;text-transform:uppercase;">Hours · Minutes · Seconds</div>
                  </div>
                </div>
                <table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0 16px;margin:24px 0;">
                  <tr>
                    <td style="padding:18px 20px;border-radius:16px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);">
                      <strong>Women</strong>
                      <p style="margin:8px 0 0;color:#e6dcff;">Runway edits, silk essentials, and statement footwear.</p>
                    </td>
                    <td style="padding:18px 20px;border-radius:16px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);">
                      <strong>Men</strong>
                      <p style="margin:8px 0 0;color:#e6dcff;">Tailored outerwear, sneakers, and tech knits.</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:18px 20px;border-radius:16px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);">
                      <strong>Home</strong>
                      <p style="margin:8px 0 0;color:#e6dcff;">Statement décor, luxury bedding, chef-grade cookware.</p>
                    </td>
                    <td style="padding:18px 20px;border-radius:16px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);">
                      <strong>Electronics</strong>
                      <p style="margin:8px 0 0;color:#e6dcff;">Smart audio, wearables, and workspace upgrades.</p>
                    </td>
                  </tr>
                </table>
                <a href="[VIP Access URL]" style="display:inline-block;padding:16px 34px;border-radius:999px;background:linear-gradient(120deg,#caaaFF,#8657ff);color:#1c1234;font-weight:600;text-decoration:none;">Enter VIP portal</a>
                <p style="margin:26px 0 0;font-size:12px;color:#a495d7;">Passcode required at checkout: <strong>VIP24</strong>. Please do not share this email — access is limited to your account.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: 'Your VIP early access to [Store Name] starts tomorrow noon. Save the link + code VIP24 for 24-hour head start: [VIP Short Link]',
    best_send_time: 'Friday 6PM',
    recommended_segment: 'vip_spenders_top20',
    expected_open_rate: '57%',
    difficulty: 'Intermediate',
    channel: 'Both',
  },
  {
    id: 'retail-abandoned-cart',
    industry: 'Retail',
    category: 'Lifecycle',
    name: 'Abandoned Cart Recovery',
    description: 'Recover carts with personalized product cards, incentive, and urgency messaging.',
    tags: ['Abandoned Cart', 'Promo', 'Urgency'],
    goal_text: 'Recover shoppers who abandoned carts 24 hours ago by showcasing saved items, limited stock messaging, and a comeback incentive.',
    email_subject: "You left something behind, [First Name] 🛒",
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#f6f9fc;font-family:'Inter',Arial,sans-serif;color:#13263a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:36px 0;background:#f6f9fc;">
      <tr>
        <td align="center">
          <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:20px;border:1px solid #dde7f2;overflow:hidden;">
            <tr>
              <td style="padding:34px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(118,74,255,0.12);color:#6c4dff;font-size:12px;font-weight:600;">Cart Saver</span>
                <h1 style="margin:24px 0 16px;font-size:26px;">Still thinking it over, [First Name]?</h1>
                <p style="margin:0 0 16px;line-height:1.6;">We saved your cart at [Store Name]. Complete your order now and take <strong>10% off with code SAVE10</strong> — but hurry, items are almost gone.</p>
                <table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0 16px;margin:24px 0;">
                  <tr>
                    <td style="padding:18px;border-radius:16px;border:1px solid #eee;">
                      <table width="100%">
                        <tr>
                          <td width="28%">
                            <img src="[Product Image 1]" alt="[Product Name 1]" style="width:100%;border-radius:12px;display:block;"/>
                          </td>
                          <td style="padding-left:18px;vertical-align:top;">
                            <strong>[Product Name 1]</strong>
                            <p style="margin:8px 0 0;color:#5f7082;">[Short Description]</p>
                            <div style="margin-top:12px;font-weight:600;color:#13263a;">[Price 1]</div>
                          </td>
                          <td style="text-align:right;vertical-align:middle;">
                            <a href="[Cart URL]" style="display:inline-block;padding:12px 24px;border-radius:999px;background:#6c4dff;color:#ffffff;font-weight:600;text-decoration:none;">Checkout</a>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:18px;border-radius:16px;border:1px solid #eee;">
                      <table width="100%">
                        <tr>
                          <td width="28%">
                            <img src="[Product Image 2]" alt="[Product Name 2]" style="width:100%;border-radius:12px;display:block;"/>
                          </td>
                          <td style="padding-left:18px;vertical-align:top;">
                            <strong>[Product Name 2]</strong>
                            <p style="margin:8px 0 0;color:#5f7082;">[Short Description]</p>
                            <div style="margin-top:12px;font-weight:600;color:#13263a;">[Price 2]</div>
                          </td>
                          <td style="text-align:right;vertical-align:middle;">
                            <a href="[Cart URL]" style="display:inline-block;padding:12px 24px;border-radius:999px;background:#6c4dff;color:#ffffff;font-weight:600;text-decoration:none;">Checkout</a>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
                <div style="padding:20px;border-radius:16px;background:rgba(108,77,255,0.08);border:1px solid rgba(108,77,255,0.18);">
                  <strong>Why act now?</strong>
                  <ul style="margin:12px 0 0;padding-left:20px;line-height:1.6;">
                    <li>10% off code SAVE10 expires in 24 hours.</li>
                    <li>Free shipping on orders over $75.</li>
                    <li>Popular items sell out fast — secure yours today.</li>
                  </ul>
                </div>
                <p style="margin:26px 0 0;font-size:12px;color:#5f7082;">Need help? Chat with our stylists or call <a href="tel:[Support Number]" style="color:#6c4dff;text-decoration:none;">[Support Number]</a>.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: 'Still eyeing your picks at [Store Name]? Use SAVE10 for 10% off — only today! Complete your order: [Cart Short Link]',
    best_send_time: 'Saturday 8AM',
    recommended_segment: 'abandoned_cart_24h',
    expected_open_rate: '49%',
    difficulty: 'Beginner',
    channel: 'Both',
  },
  {
    id: 'banking-fraud-alert',
    industry: 'Banking',
    category: 'Security',
    name: 'Fraud Alert & Security Check-in',
    description: 'Reassure customers with proactive security checklist and fraud reporting links.',
    tags: ['Security', 'Trust', 'Education'],
    goal_text: 'Proactively educate customers on account security, highlight new protections, and drive two-factor adoption.',
    email_subject: 'Keeping your account safe — action steps inside',
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#101820;font-family:'Inter',Arial,sans-serif;color:#f4f6f8;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:40px 0;background:#101820;">
      <tr>
        <td align="center">
          <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="background:linear-gradient(135deg,#15202b,#0d1419);border-radius:22px;border:1px solid rgba(0,255,149,0.28);overflow:hidden;">
            <tr>
              <td style="padding:38px;">
                <span style="display:inline-block;padding:8px 18px;border-radius:999px;background:rgba(0,255,149,0.12);color:#4cf5b6;font-size:12px;font-weight:600;">Security Update</span>
                <h1 style="margin:24px 0 16px;font-size:26px;color:#f4f6f8;">We are strengthening your protection</h1>
                <p style="margin:0 0 16px;line-height:1.6;color:#d5dde4;">Fraud attempts continue to evolve. Here is how [Bank Name] keeps your account secure — and what you can do today for extra peace of mind.</p>
                <table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0 14px;margin:26px 0;">
                  <tr>
                    <td style="padding:18px 20px;border-radius:16px;background:rgba(0,255,149,0.08);border:1px solid rgba(0,255,149,0.24);">
                      <strong>Enable Two-Factor Authentication</strong>
                      <p style="margin:8px 0 0;line-height:1.6;">Use biometrics or OTP codes every time you log in. <a href="[2FA Link]" style="color:#4cf5b6;text-decoration:none;">Set up 2FA now →</a></p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:18px 20px;border-radius:16px;background:rgba(13,20,25,0.85);border:1px solid rgba(255,255,255,0.04);">
                      <strong>Security Health Tips</strong>
                      <ul style="margin:12px 0 0;padding-left:20px;line-height:1.6;">
                        <li>Review account alerts weekly to catch anything unexpected.</li>
                        <li>Never share one-time codes or passwords with anyone.</li>
                        <li>Use unique passwords and update them every 90 days.</li>
                      </ul>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:18px 20px;border-radius:16px;background:rgba(0,255,149,0.08);border:1px solid rgba(0,255,149,0.24);">
                      <strong>Report suspicious activity instantly</strong>
                      <p style="margin:8px 0 0;line-height:1.6;">Call our fraud hotline <a href="tel:[Fraud Hotline]" style="color:#4cf5b6;text-decoration:none;">[Fraud Hotline]</a> or submit via the secure portal. We monitor 24/7.</p>
                    </td>
                  </tr>
                </table>
                <a href="[Security Center URL]" style="display:inline-block;padding:16px 32px;border-radius:999px;background:linear-gradient(120deg,#00ff95,#00c882);color:#032418;font-weight:600;text-decoration:none;">Review my security checklist</a>
                <p style="margin:26px 0 0;font-size:12px;color:#7f8b97;">If you receive a suspicious message, forward it to <a href="mailto:security@[bankdomain].com" style="color:#4cf5b6;">security@[bankdomain].com</a>. Need help right now? Call <a href="tel:[Support Number]" style="color:#4cf5b6;">[Support Number]</a>.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: '[Bank Name] Security: Protect your account in minutes. Enable 2FA & review tips: [Security Short Link]. Call [Fraud Hotline] for urgent help.',
    best_send_time: 'Sunday 3PM',
    recommended_segment: 'all_customers_security',
    expected_open_rate: '55%',
    difficulty: 'Beginner',
    channel: 'Both',
  },
  {
    id: 'banking-loan-preapproval',
    industry: 'Banking',
    category: 'Lending',
    name: 'Loan Pre-Approval Alert',
    description: 'Announce personal loan pre-approval with rate table and compliance disclosures.',
    tags: ['Lending', 'Pre-approval', 'Cross-sell'],
    goal_text: 'Notify qualified customers about personal loan pre-approval, highlight flexible terms, and drive digital application starts.',
    email_subject: "[First Name], you're pre-approved for up to $25,000",
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#f8f9fb;font-family:'Inter',Arial,sans-serif;color:#141c2c;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:38px 0;background:#f8f9fb;">
      <tr>
        <td align="center">
          <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:20px;border:1px solid #dee4f0;overflow:hidden;">
            <tr>
              <td style="padding:36px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(20,28,44,0.08);color:#223253;font-size:12px;font-weight:600;">Personal Loan</span>
                <h1 style="margin:24px 0 14px;font-size:28px;color:#141c2c;">Pre-approved: up to $25,000 within 24 hours</h1>
                <p style="margin:0 0 16px;line-height:1.6;">Hi [First Name],</p>
                <p style="margin:0 0 16px;line-height:1.6;">Based on your relationship with [Bank Name], you are pre-approved for a personal loan. Choose the term that fits and complete your application online in five minutes.</p>
                <table width="100%" cellspacing="0" cellpadding="0" style="margin:24px 0;border-collapse:collapse;">
                  <tr>
                    <th style="padding:16px;text-align:left;background:#141c2c;color:#ffffff;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;">Amount</th>
                    <th style="padding:16px;text-align:left;background:#141c2c;color:#ffffff;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;">Rate (APR)</th>
                    <th style="padding:16px;text-align:left;background:#141c2c;color:#ffffff;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;">Term</th>
                    <th style="padding:16px;text-align:left;background:#141c2c;color:#ffffff;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;">Est. Monthly</th>
                  </tr>
                  <tr>
                    <td style="padding:16px;border-bottom:1px solid #e9eef6;">$10,000</td>
                    <td style="padding:16px;border-bottom:1px solid #e9eef6;">6.99%</td>
                    <td style="padding:16px;border-bottom:1px solid #e9eef6;">36 months</td>
                    <td style="padding:16px;border-bottom:1px solid #e9eef6;">$309</td>
                  </tr>
                  <tr>
                    <td style="padding:16px;border-bottom:1px solid #e9eef6;">$15,000</td>
                    <td style="padding:16px;border-bottom:1px solid #e9eef6;">7.49%</td>
                    <td style="padding:16px;border-bottom:1px solid #e9eef6;">48 months</td>
                    <td style="padding:16px;border-bottom:1px solid #e9eef6;">$364</td>
                  </tr>
                  <tr>
                    <td style="padding:16px;">$25,000</td>
                    <td style="padding:16px;">8.25%</td>
                    <td style="padding:16px;">60 months</td>
                    <td style="padding:16px;">$511</td>
                  </tr>
                </table>
                <div style="margin:28px 0;padding:22px;border-radius:18px;background:rgba(41,128,185,0.08);border:1px solid rgba(41,128,185,0.22);">
                  <strong style="color:#1c5f95;">Why customers choose us</strong>
                  <ul style="margin:12px 0 0;padding-left:20px;line-height:1.6;">
                    <li>No origination fees or prepayment penalties.</li>
                    <li>Funds deposited into your account as soon as next business day.</li>
                    <li>Track progress and make payments in our mobile app.</li>
                  </ul>
                </div>
                <a href="[Application URL]" style="display:inline-block;padding:16px 32px;border-radius:999px;background:linear-gradient(120deg,#1c5f95,#2a8cd0);color:#ffffff;font-weight:600;text-decoration:none;">Start your application</a>
                <p style="margin:26px 0 0;font-size:11px;color:#6a768a;line-height:1.5;">Representative example: For a $10,000 loan with a 36-month term at 6.99% APR, the monthly payment is $309. Offer valid through [Offer Expiration Date]. Subject to final verification.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: '[Bank Name]: You are pre-approved for a personal loan up to $25K. Apply in 5 minutes: [Application Short Link]',
    best_send_time: 'Thursday 10AM',
    recommended_segment: 'loan_preapproved_personal',
    expected_open_rate: '39%',
    difficulty: 'Beginner',
    channel: 'Both',
  },
  {
    id: 'banking-card-upgrade',
    industry: 'Banking',
    category: 'Upsell',
    name: 'Credit Card Upgrade Offer',
    description: 'Invite qualified cardholders to upgrade with benefit comparison and cash-back calculator.',
    tags: ['Credit Card', 'Upsell', 'Loyalty'],
    goal_text: 'Upgrade long-tenured credit card customers to a premium tier by showcasing benefits, incentives, and easy activation.',
    email_subject: "You've earned it — upgrade to [Card Name] Platinum",
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#0f1723;font-family:'Inter',Arial,sans-serif;color:#f5f7fa;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:42px 0;background:#0f1723;">
      <tr>
        <td align="center">
          <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="background:linear-gradient(135deg,#152437,#0b1624);border-radius:24px;border:1px solid rgba(66,133,244,0.35);overflow:hidden;">
            <tr>
              <td style="padding:40px;">
                <span style="display:inline-block;padding:8px 18px;border-radius:999px;background:rgba(66,133,244,0.18);color:#6fa3ff;font-size:12px;font-weight:600;">Exclusive Upgrade</span>
                <h1 style="margin:24px 0 16px;font-size:28px;color:#f5f7fa;">[First Name], your Platinum tier awaits</h1>
                <p style="margin:0 0 18px;line-height:1.7;color:#d7e3f8;">You have been with [Bank Name] for 12+ months of impeccable payment history. Unlock more travel, dining, and cash-back power with the new <strong>[Card Name] Platinum</strong>.</p>
                <table width="100%" cellspacing="0" cellpadding="0" style="margin:30px 0;border-collapse:collapse;">
                  <tr>
                    <th style="text-align:left;padding:16px;background:rgba(255,255,255,0.06);border-bottom:1px solid rgba(255,255,255,0.08);font-size:12px;text-transform:uppercase;letter-spacing:0.08em;">Benefit</th>
                    <th style="text-align:left;padding:16px;background:rgba(255,255,255,0.06);border-bottom:1px solid rgba(255,255,255,0.08);font-size:12px;text-transform:uppercase;letter-spacing:0.08em;">Current Card</th>
                    <th style="text-align:left;padding:16px;background:rgba(255,255,255,0.06);border-bottom:1px solid rgba(255,255,255,0.08);font-size:12px;text-transform:uppercase;letter-spacing:0.08em;">Platinum</th>
                  </tr>
                  <tr>
                    <td style="padding:16px;border-bottom:1px solid rgba(255,255,255,0.08);">Cash-back on dining</td>
                    <td style="padding:16px;border-bottom:1px solid rgba(255,255,255,0.08);">2%</td>
                    <td style="padding:16px;border-bottom:1px solid rgba(255,255,255,0.08);color:#6fa3ff;font-weight:600;">4%</td>
                  </tr>
                  <tr>
                    <td style="padding:16px;border-bottom:1px solid rgba(255,255,255,0.08);">Airport lounge access</td>
                    <td style="padding:16px;border-bottom:1px solid rgba(255,255,255,0.08);">Not included</td>
                    <td style="padding:16px;border-bottom:1px solid rgba(255,255,255,0.08);color:#6fa3ff;font-weight:600;">Priority Pass (2 visits/mo)</td>
                  </tr>
                  <tr>
                    <td style="padding:16px;border-bottom:1px solid rgba(255,255,255,0.08);">Annual fee</td>
                    <td style="padding:16px;border-bottom:1px solid rgba(255,255,255,0.08);">$95</td>
                    <td style="padding:16px;border-bottom:1px solid rgba(255,255,255,0.08);color:#6fa3ff;font-weight:600;">$0 first year</td>
                  </tr>
                  <tr>
                    <td style="padding:16px;">Global travel insurance</td>
                    <td style="padding:16px;">Limited</td>
                    <td style="padding:16px;color:#6fa3ff;font-weight:600;">$1M coverage</td>
                  </tr>
                </table>
                <div style="margin:32px 0;padding:24px;border-radius:18px;background:rgba(255,255,255,0.05);">
                  <div style="font-weight:600;letter-spacing:0.08em;font-size:12px;color:#6fa3ff;text-transform:uppercase;">Your cash-back potential</div>
                  <p style="margin:12px 0;line-height:1.6;">With your average monthly spend of <strong>$[Monthly Spend]</strong>, Platinum unlocks up to <strong>$[Projected Cashback]</strong> in annual cash-back.</p>
                  <table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0 10px;">
                    <tr>
                      <td style="padding:14px 16px;border-radius:12px;background:rgba(66,133,244,0.12);">
                        Dining &amp; delivery — upgrade to 4% cash-back
                      </td>
                      <td style="text-align:right;padding-left:12px;color:#6fa3ff;font-weight:600;">+$[Dining Delta]</td>
                    </tr>
                    <tr>
                      <td style="padding:14px 16px;border-radius:12px;background:rgba(66,133,244,0.12);">
                        Travel &amp; transit — upgrade to 3% cash-back
                      </td>
                      <td style="text-align:right;padding-left:12px;color:#6fa3ff;font-weight:600;">+$[Travel Delta]</td>
                    </tr>
                  </table>
                </div>
                <p style="margin:0 0 18px;line-height:1.6;color:#d7e3f8;">Take advantage of a <strong>$0 annual fee for the first year</strong>. Upgrading preserves your account age and credit history.</p>
                <a href="[Upgrade URL]" style="display:inline-block;padding:16px 36px;border-radius:999px;background:linear-gradient(120deg,#3d8bff,#1f68f3);color:#ffffff;font-weight:600;text-decoration:none;">Upgrade to Platinum</a>
                <p style="margin:28px 0 0;font-size:11px;color:#8d9bb0;">Representative APR ranges from [APR Range]. Subject to credit approval. See Terms &amp; Conditions.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: '[Bank Name]: Congrats [First Name]! You qualify for [Card Name] Platinum with $0 fee year one. Tap to upgrade instantly: [Upgrade Short Link]',
    best_send_time: 'Tuesday 8AM',
    recommended_segment: 'cardholders_12mo_good_standing',
    expected_open_rate: '41%',
    difficulty: 'Intermediate',
    channel: 'Both',
  },
  {
    id: 'banking-welcome-series',
    industry: 'Banking',
    category: 'Lifecycle',
    name: 'New Account Welcome Series',
    description: 'Onboard new account holders with app download prompts and first transaction checklist.',
    tags: ['Onboarding', 'App Adoption', 'Security'],
    goal_text: 'Guide new banking customers through onboarding: confirm account setup, encourage first transaction, and promote mobile app usage.',
    email_subject: 'Welcome to [Bank Name] — your account is ready',
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background-color:#eff4fb;font-family:'Inter',Arial,sans-serif;color:#0f1e2f;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:40px 0;background-color:#eff4fb;">
      <tr>
        <td align="center">
          <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:20px;border:1px solid #d8e4f3;overflow:hidden;">
            <tr>
              <td style="padding:36px;">
                <span style="display:inline-block;padding:8px 18px;border-radius:999px;background:rgba(12,56,108,0.12);color:#0c386c;font-size:12px;font-weight:600;">Welcome Series</span>
                <h1 style="margin:24px 0 16px;font-size:28px;color:#0f1e2f;">Your new account is ready to move</h1>
                <p style="margin:0 0 16px;line-height:1.6;">Hi [First Name],</p>
                <p style="margin:0 0 16px;line-height:1.6;">We are thrilled you chose [Bank Name]. Complete these steps today to unlock secure, everyday banking within minutes.</p>
                <div style="margin:28px 0;">
                  <table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0 12px;">
                    <tr>
                      <td style="padding:18px 20px;border-radius:16px;border:1px solid #e3edf8;">
                        <table width="100%">
                          <tr>
                            <td width="8%" style="vertical-align:top;">
                              <div style="width:24px;height:24px;border-radius:6px;background:#0c386c;color:#ffffff;text-align:center;line-height:24px;font-weight:600;">1</div>
                            </td>
                            <td style="padding-left:16px;">
                              <strong>Activate your debit card</strong>
                              <p style="margin:8px 0 0;line-height:1.6;">Set your PIN and make a small purchase to activate card controls.</p>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:18px 20px;border-radius:16px;border:1px solid #e3edf8;">
                        <table width="100%">
                          <tr>
                            <td width="8%" style="vertical-align:top;">
                              <div style="width:24px;height:24px;border-radius:6px;background:#0c386c;color:#ffffff;text-align:center;line-height:24px;font-weight:600;">2</div>
                            </td>
                            <td style="padding-left:16px;">
                              <strong>Download the mobile app</strong>
                              <p style="margin:8px 0 0;line-height:1.6;">Monitor balances, deposit checks, and enable biometric login in seconds.</p>
                              <div style="margin-top:12px;">
                                <a href="[iOS App Link]" style="display:inline-block;margin-right:8px;">
                                  <img src="https://placehold.co/140x44?text=App+Store" alt="Download on App Store" style="display:block;"/>
                                </a>
                                <a href="[Android App Link]" style="display:inline-block;">
                                  <img src="https://placehold.co/140x44?text=Google+Play" alt="Get it on Google Play" style="display:block;"/>
                                </a>
                              </div>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:18px 20px;border-radius:16px;border:1px solid #e3edf8;">
                        <table width="100%">
                          <tr>
                            <td width="8%" style="vertical-align:top;">
                              <div style="width:24px;height:24px;border-radius:6px;background:#0c386c;color:#ffffff;text-align:center;line-height:24px;font-weight:600;">3</div>
                            </td>
                            <td style="padding-left:16px;">
                              <strong>Schedule your first transfer</strong>
                              <p style="margin:8px 0 0;line-height:1.6;">Set up direct deposit or move funds from another institution to start earning.</p>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </div>
                <div style="padding:20px;border-radius:16px;background:#0f1e2f;color:#ffffff;">
                  <strong>Security essentials</strong>
                  <ul style="margin:12px 0 0;padding-left:20px;line-height:1.5;">
                    <li>Enable two-factor authentication in Settings → Security.</li>
                    <li>Set custom alerts for balance and card transactions.</li>
                    <li>Review our privacy commitments any time.</li>
                  </ul>
                </div>
                <p style="margin:24px 0 12px;line-height:1.6;">Need help? Our specialists are available 24/7 at <a href="tel:[Support Number]" style="color:#0c386c;text-decoration:none;">[Support Number]</a>.</p>
                <p style="margin:0;line-height:1.6;">Welcome aboard,<br/>The [Bank Name] Client Success Team</p>
                <p style="margin:28px 0 0;font-size:11px;color:#6a7a8c;">[Bank Name], Member FDIC · Equal Housing Lender · View our <a href="[Privacy Link]" style="color:#0c386c;">Privacy Policy</a></p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: 'Welcome to [Bank Name], [First Name]! Activate your card and download our app to start banking today: [App Short Link]',
    best_send_time: 'Friday 9AM',
    recommended_segment: 'new_accounts_week1',
    expected_open_rate: '62%',
    difficulty: 'Beginner',
    channel: 'Both',
  },
  {
    id: 'hotels-seasonal-package',
    industry: 'Hotels',
    category: 'Seasonal',
    name: 'Seasonal Package Promotion',
    description: 'Highlight three seasonal getaway packages with vivid imagery and group booking options.',
    tags: ['Seasonal', 'Packages', 'Group Travel'],
    goal_text: 'Promote limited-time seasonal hotel packages to past guests with compelling visuals, tiered pricing, and a group booking call-to-action.',
    email_subject: 'Summer at [Hotel Name] — packages from $199/night',
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background-color:#f2fbff;font-family:'Helvetica Neue',Arial,sans-serif;color:#0d1d2c;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f2fbff;padding:40px 0;">
      <tr>
        <td align="center">
          <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="background-color:#ffffff;border-radius:20px;border:1px solid #d4eef4;overflow:hidden;">
            <tr>
              <td style="padding:0;">
                <img src="https://placehold.co/640x260" alt="Summer escape" style="display:block;width:100%;"/>
              </td>
            </tr>
            <tr>
              <td style="padding:36px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(255,133,54,0.12);color:#ff7436;font-size:12px;font-weight:600;">Seasonal Spotlight</span>
                <h1 style="margin:24px 0 16px;font-size:28px;color:#0d1d2c;">Summer escapes crafted for you</h1>
                <p style="margin:0 0 16px;line-height:1.6;">[First Name], sunshine season is calling. We curated three limited-time experiences to make your next stay at [Hotel Name] unforgettable.</p>
                <table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0 18px;">
                  <tr>
                    <td style="border:1px solid #e0f1f7;border-radius:16px;padding:20px;">
                      <table width="100%">
                        <tr>
                          <td width="32%">
                            <img src="https://placehold.co/180x160" alt="Coastal retreat" style="width:100%;border-radius:14px;display:block;"/>
                          </td>
                          <td style="padding-left:20px;vertical-align:top;">
                            <strong style="font-size:18px;">Coastal Sunrise Retreat</strong>
                            <p style="margin:8px 0;line-height:1.6;">Three nights with beachside yoga, breakfast daily, and sunset cruise credits.</p>
                            <p style="margin:12px 0 0;font-weight:600;color:#00a069;">From $199/night</p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td style="border:1px solid #e0f1f7;border-radius:16px;padding:20px;">
                      <table width="100%">
                        <tr>
                          <td width="32%">
                            <img src="https://placehold.co/180x160" alt="Family adventure" style="width:100%;border-radius:14px;display:block;"/>
                          </td>
                          <td style="padding-left:20px;vertical-align:top;">
                            <strong style="font-size:18px;">Family Adventure Passport</strong>
                            <p style="margin:8px 0;line-height:1.6;">Five-day getaway with kids club access, waterpark passes, and dine-in credits.</p>
                            <p style="margin:12px 0 0;font-weight:600;color:#00a069;">From $249/night</p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td style="border:1px solid #e0f1f7;border-radius:16px;padding:20px;">
                      <table width="100%">
                        <tr>
                          <td width="32%">
                            <img src="https://placehold.co/180x160" alt="Private villa" style="width:100%;border-radius:14px;display:block;"/>
                          </td>
                          <td style="padding-left:20px;vertical-align:top;">
                            <strong style="font-size:18px;">Private Villa Collective</strong>
                            <p style="margin:8px 0;line-height:1.6;">Residences for groups of six with private chef tasting and dedicated concierge.</p>
                            <p style="margin:12px 0 0;font-weight:600;color:#00a069;">From $399/night</p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
                <div style="margin:28px 0;padding:18px;border-radius:16px;background:rgba(0,145,105,0.08);border:1px solid rgba(0,145,105,0.25);">
                  <strong style="color:#008b6a;">Planning a group retreat?</strong>
                  <p style="margin:12px 0 0;line-height:1.6;">Our event studio will craft a custom itinerary for teams, celebrations, and reunions.</p>
                  <a href="[Group Booking URL]" style="display:inline-block;margin-top:12px;padding:14px 28px;border-radius:999px;background:linear-gradient(120deg,#00dbaa,#02a46f);color:#07221b;font-weight:600;text-decoration:none;">Request a group proposal</a>
                </div>
                <p style="margin:0 0 16px;line-height:1.6;">Select your preferred dates before [Offer Close Date]; seasonal packages are limited and sell quickly.</p>
                <a href="[Booking URL]" style="display:inline-block;padding:16px 36px;border-radius:999px;background:linear-gradient(120deg,#00bcd4,#0077c8);color:#ffffff;font-weight:600;text-decoration:none;">Explore availability</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: '[Hotel Name]: Summer packages are live! From $199/night with yoga, spa, and family perks. Book by [Offer Close Date]: [Short Link]',
    best_send_time: 'Monday 10AM',
    recommended_segment: 'past_guests_all',
    expected_open_rate: '44%',
    difficulty: 'Beginner',
    channel: 'Both',
  },
  {
    id: 'hotels-loyalty-upgrade',
    industry: 'Hotels',
    category: 'Loyalty',
    name: 'Loyalty Tier Upgrade',
    description: 'Motivate loyalty members one stay away from Gold with gamified visuals and urgency.',
    tags: ['Loyalty', 'Gamification', 'Upsell'],
    goal_text: 'Motivate near-Gold loyalty members to book one more stay by showcasing elite benefits and a personal countdown.',
    email_subject: "You're just 1 stay away from Gold status 🥇",
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background-color:#0f141b;font-family:'Helvetica Neue',Arial,sans-serif;color:#f5f5f5;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0f141b;padding:36px 0;">
      <tr>
        <td align="center">
          <table role="presentation" width="620" cellspacing="0" cellpadding="0" style="background:linear-gradient(135deg,#1b2733,#10161f);border-radius:20px;border:1px solid rgba(241,208,92,0.35);overflow:hidden;">
            <tr>
              <td style="padding:36px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(241,208,92,0.18);color:#f1d05c;font-size:12px;font-weight:600;">Elite Status Alert</span>
                <h1 style="margin:24px 0 16px;font-size:28px;color:#fdf6d2;">Gold is within reach, [First Name]</h1>
                <p style="margin:0 0 16px;line-height:1.7;color:#e9e5d7;">You are currently at <strong>[Nights Completed] nights</strong>. One more stay unlocks Gold status — and a world of exclusive experiences at [Hotel Brand].</p>
                <div style="margin:28px 0;padding:24px;border-radius:18px;background:rgba(241,208,92,0.08);border:1px solid rgba(241,208,92,0.22);">
                  <table width="100%" cellspacing="0" cellpadding="0">
                    <tr>
                      <td style="width:60%;padding-right:20px;">
                        <div style="font-weight:600;font-size:14px;text-transform:uppercase;color:#f1d05c;margin-bottom:8px;">Progress to Gold</div>
                        <div style="position:relative;border-radius:999px;background:rgba(255,255,255,0.08);height:18px;">
                          <div style="position:absolute;top:0;left:0;height:18px;border-radius:999px;background:linear-gradient(120deg,#f9e493,#d6a636);width:[Progress Percent]%;">
                          </div>
                        </div>
                        <div style="margin-top:12px;font-size:12px;color:#d0c8af;">[Nights Completed]/[Gold Threshold] nights completed</div>
                      </td>
                      <td style="vertical-align:top;">
                        <ul style="margin:0;padding-left:20px;line-height:1.6;color:#e9e5d7;">
                          <li>Complimentary suite upgrade vouchers</li>
                          <li>Guaranteed 4pm late checkout</li>
                          <li>Exclusive welcome amenity &amp; lounge access</li>
                        </ul>
                      </td>
                    </tr>
                  </table>
                </div>
                <p style="margin:0 0 16px;line-height:1.6;color:#e9e5d7;">Select your next stay dates below. Gold status activates immediately after checkout.</p>
                <a href="[Booking URL]" style="display:inline-block;padding:16px 36px;border-radius:999px;background:linear-gradient(120deg,#f9e493,#d6a636);color:#1f1400;font-weight:600;text-decoration:none;">Book your qualifying stay</a>
                <p style="margin:24px 0 0;font-size:12px;color:#b3a579;">Need just one more night? Consider our weekday stay credits available through [Deadline Date].</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: 'Almost there, [First Name]! One more stay unlocks Gold perks at [Hotel Brand]. Book now: [Booking Short Link]',
    best_send_time: 'Wednesday 9AM',
    recommended_segment: 'loyalty_gold_threshold',
    expected_open_rate: '52%',
    difficulty: 'Intermediate',
    channel: 'Both',
  },
  {
    id: 'hotels-post-stay-winback',
    industry: 'Hotels',
    category: 'Retention',
    name: 'Post-Stay Win-Back',
    description: 'Invite past guests back with a generous return offer and curated room packages.',
    tags: ['Win-back', 'Retention', 'Discount'],
    goal_text: 'Re-engage guests who departed 90 days ago by offering an exclusive returning guest package and highlighting what is new on property.',
    email_subject: "We miss you, [First Name] — here's 20% off your next stay",
    email_body: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background-color:#f7f5f0;font-family:'Helvetica Neue',Arial,sans-serif;color:#222;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f7f5f0;padding:36px 0;">
      <tr>
        <td align="center">
          <table role="presentation" width="620" cellspacing="0" cellpadding="0" style="background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2d4c4;">
            <tr>
              <td style="padding:32px;">
                <span style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(191,140,82,0.12);color:#b97c3c;font-size:12px;font-weight:600;">Loyalty Thank You</span>
                <h1 style="margin:24px 0 16px;font-size:26px;color:#1d1b19;">Welcome back for another memorable stay</h1>
                <p style="margin:0 0 16px;line-height:1.6;">Hi [First Name],</p>
                <p style="margin:0 0 16px;line-height:1.6;">It has been since <strong>[Last Stay Month]</strong> that we had the pleasure of hosting you at [Hotel Name]. We have missed your presence — so we have unlocked an exclusive <strong>20% welcome-back rate</strong> just for you.</p>
                <div style="margin:28px 0;padding:20px;border-radius:16px;background:linear-gradient(135deg,#fff1de,#fce3c9);border:1px solid #f0d7b7;">
                  <h2 style="margin:0 0 12px;color:#b97c3c;">Reserve by [Offer Expiry Date]</h2>
                  <p style="margin:0;line-height:1.6;">Use code <strong>WELCOME20</strong> to claim your savings on stays through [Stay Window End].</p>
                </div>
                <table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0 16px;">
                  <tr>
                    <td style="padding:16px 20px;border-radius:14px;border:1px solid #efebe3;">
                      <table width="100%">
                        <tr>
                          <td width="30%">
                            <img src="https://placehold.co/160x120" alt="Room" style="border-radius:12px;width:100%;display:block;"/>
                          </td>
                          <td style="padding-left:20px;vertical-align:top;">
                            <strong>Skyline Suite</strong>
                            <p style="margin:8px 0 0;line-height:1.5;">Includes lounge access, sunset cocktail hour, and butler service.</p>
                            <p style="margin:12px 0 0;color:#b97c3c;font-weight:600;">From $389/night</p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:16px 20px;border-radius:14px;border:1px solid #efebe3;">
                      <table width="100%">
                        <tr>
                          <td width="30%">
                            <img src="https://placehold.co/160x120" alt="Room" style="border-radius:12px;width:100%;display:block;"/>
                          </td>
                          <td style="padding-left:20px;vertical-align:top;">
                            <strong>Signature King</strong>
                            <p style="margin:8px 0 0;line-height:1.5;">Perfect for weekend escapes with breakfast in bed and spa credits.</p>
                            <p style="margin:12px 0 0;color:#b97c3c;font-weight:600;">From $249/night</p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:16px 20px;border-radius:14px;border:1px solid #efebe3;">
                      <table width="100%">
                        <tr>
                          <td width="30%">
                            <img src="https://placehold.co/160x120" alt="Room" style="border-radius:12px;width:100%;display:block;"/>
                          </td>
                          <td style="padding-left:20px;vertical-align:top;">
                            <strong>Family Retreat</strong>
                            <p style="margin:8px 0 0;line-height:1.5;">Two-bedroom residence with kids club access and complimentary breakfast.</p>
                            <p style="margin:12px 0 0;color:#b97c3c;font-weight:600;">From $329/night</p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
                <p style="margin:24px 0 16px;line-height:1.6;">We have refreshed our lobby, added live jazz on Fridays, and introduced a new chef's tasting menu. We would love for you to experience it first.</p>
                <a href="[Booking URL]" style="display:inline-block;padding:16px 32px;border-radius:999px;background:linear-gradient(120deg,#f0c187,#d9a261);color:#1f1f1f;font-weight:600;text-decoration:none;">Book your return stay</a>
                <p style="margin:24px 0 0;font-size:12px;color:#6f6f6f;">Offer valid through [Offer Expiry Date]. Subject to availability. Cannot be combined with other promotions.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
    sms_body: "Hi [First Name], it's [Hotel Name]! We've missed you since [Last Stay Month]. Use code WELCOME20 for 20% off your next stay booked by [Offer Expiry Date].",
    best_send_time: 'Tuesday 11AM',
    recommended_segment: 'past_guests_90_days',
    expected_open_rate: '46%',
    difficulty: 'Beginner',
    channel: 'Both',
  },
]

export default templates

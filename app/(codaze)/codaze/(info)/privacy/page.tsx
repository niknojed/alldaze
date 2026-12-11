import type { Metadata } from 'next';
import Link from 'next/link';
import { CODAZE_CONTACT_EMAIL as CONTACT_EMAIL, CODAZE_POLICY_UPDATED, LEGAL_ENTITY } from '@/components/legal/shared';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'What Codaze stores, what stays on your phone, who can see it, and how to delete it.',
  alternates: { canonical: '/codaze/privacy' },
};

export default function CodazePrivacyPage() {
  return (
    <article>
      <h1>Privacy Policy</h1>
      <p className="cz-updated">Last updated {CODAZE_POLICY_UPDATED}</p>

      <p className="cz-lede">
        Codaze is an app for parents who share their kids across two homes. {LEGAL_ENTITY}, doing business as AllDazeWork (&ldquo;we&rdquo;), makes it.
        This policy covers the Codaze iPhone app and these pages.
      </p>

      <section className="cz-short" aria-labelledby="short">
        <h2 id="short">The short version</h2>
        <ul>
          <li>We store what you add to Codaze so it stays in step across your phone and survives a reinstall.</li>
          <li>If you invite your coparent or your partner, they see the plan you share with them. Your Journal is only yours.</li>
          <li>We don&rsquo;t sell your data, show ads, or track you across other apps and websites.</li>
          <li>Codaze uses your location only during a custody swap you start as a Live Swap: to show your route and when you&rsquo;ll arrive, and, if you turn on <strong>Share my location</strong> for that swap, to show the people in it where you are until you get there. We keep only your latest position and delete it when you arrive or the swap ends.</li>
          <li>You can delete your account, and everything in it, from inside the app.</li>
        </ul>
      </section>

      <h2 id="what">What you add, and what we store</h2>
      <dl className="cz-dl">
        <dt>Your account</dt>
        <dd>Your name and email address. Your password is handled by our sign-in provider; we can&rsquo;t read it.</dd>
        <dt>Your kids</dt>
        <dd>Names, nicknames, birthdays and the color you pick for each child.</dd>
        <dt>Your photo and your kids&rsquo; photos</dt>
        <dd>The photo you add for yourself and the one you add for each child, if you add them. They are stored privately with your account, beside your Journal photos, so they come back when you sign in again or change phones. Only you can see them. A coparent or partner never sees your photos, and each parent adds their own.</dd>
        <dt>The people in your plans</dt>
        <dd>Names and roles of coparents, partners and helpers, and any phone number or email address you enter for them. Codaze doesn&rsquo;t contact them. An invite goes from your own Messages or share sheet.</dd>
        <dt>Invites</dt>
        <dd>The invite code, who it&rsquo;s for, and when it was used, cancelled or ran out. A code ends after 14 days. A note you add to an invite is shown to whoever opens its link.</dd>
        <dt>Your plans</dt>
        <dd>Rhythms and swap times, special days and school breaks, events and who takes and picks up for them, pickups, the names of places and the addresses you type, changes and requests, checklists and guidelines.</dd>
        <dt>Your Journal</dt>
        <dd>Entries, the photos you attach, mood check-ins, promises, rituals, and when you mark them done. Voice notes stay on your phone.</dd>
        <dt>Notifications</dt>
        <dd>If you allow notifications: a push token for each phone you use, that phone&rsquo;s time zone, and which kinds of notification you turned off.</dd>
        <dt>A kid&rsquo;s number</dt>
        <dd>If you save your kid&rsquo;s phone number, it is kept on the plan you share for that kid, so the other parent on that plan sees it and can change it. It is used to text your kid a swap&rsquo;s link, from your own Messages, and for nothing else. You pick it from your contacts in Apple&rsquo;s picker; Codaze never reads your address book.</dd>
        <dt>A swap in progress</dt>
        <dd>While a swap is in progress: which step it is at (on the way, here), its times, whether you said you&rsquo;re running late and by about how much, and, only if you chose to share your location for that swap, your arrival time and your latest position. The position is one row that each new one replaces, with where the swap is heading beside it: never a history, a trail or a route. It is deleted when you arrive, when the swap ends or is stopped, when you turn sharing off, and in any case after two hours. The rest is removed within an hour of the swap ending. A swap&rsquo;s record keeps the times you left, arrived and finished, and no coordinates, distances, routes or speeds. If the swap&rsquo;s text was sent: a code for its link, which stops working an hour after the swap ends, who the text went to, and the time the link was first opened. If a kid shares their location back from the link, their latest position, kept the same way and deleted the same way.</dd>
      </dl>

      <h2 id="phone">What stays on your phone</h2>
      <ul>
        <li><strong>Where you are.</strong> Codaze reads your location only while a Live Swap you started is on the way: from the moment you tap <strong>Start Live Swap</strong> until you tap <strong>I&rsquo;m here</strong>, and never for more than two hours in the background. Your phone sends where it is and where the swap is to Apple&rsquo;s maps service, which answers with the route and how long the drive is; your own screen shows them on a map. That request goes to Apple, not to us.</li>
        <li><strong>Sharing where you are.</strong> Each Live Swap has a switch, <strong>Share my location</strong>, which names who would see it. It is off until you turn it on. With it on, and only until you arrive, your phone also sends us your latest position and your arrival time, and the people in that swap see where you are on a map: the other parent in Codaze, and whoever opens the link in the swap&rsquo;s text. We keep one position, the latest, and delete it when you arrive, when the swap ends or is stopped, when you turn sharing off, and after two hours at most. We keep no history, trail or route, and a swap&rsquo;s record never holds a position. With the switch off we receive no position and no arrival time. When you search for a place, Apple may use where your phone is to order the results. Codaze doesn&rsquo;t send it.</li>
        <li><strong>Where an exchange spot is.</strong> You pick a place by searching for its name or address; the words you type go to Apple&rsquo;s maps service to find it. The place&rsquo;s name and address are kept on your plan. Where it is on a map is kept on your phone. We receive it only as the place a swap is heading, beside your position, while you share your location for that swap, and it is deleted with that position.</li>
        <li><strong>Location permission.</strong> Codaze asks for &ldquo;While Using the App&rdquo; and never for &ldquo;Always&rdquo;. While your location is being read, your iPhone shows its location indicator. If you decline, swaps work without it.</li>
        <li><strong>The link in a swap&rsquo;s text.</strong> When the other parent isn&rsquo;t on Codaze, or you saved a number for your kid, starting a Live Swap opens your own Messages with one text: &ldquo;On my way&rdquo; and a link. You send it yourself, or cancel. Anyone who opens the link sees your first name, your kid&rsquo;s first name, the place&rsquo;s name and, if you turned on Share my location, your arrival time and where you are on a map until you arrive. It asks for no account and closes an hour after the swap ends. We note the time the link was first opened, so your screen can say it was. To stop links from being guessed, we count tries at links that don&rsquo;t exist against a scrambled form of the network address they came from, for an hour; nothing else is kept about anyone who opens a real link.</li>
        <li><strong>A kid sharing back.</strong> On a pickup, a kid of 13 or older who got that text can tap <strong>Share my location</strong> on the link&rsquo;s page to show the parent coming for them where they are. Their browser asks them first. Only that parent sees it, on their own map: the other parent never does. It is their latest position only, sent while the page is open, and it stops when they tap <strong>Stop</strong>, leave the page, the swap ends, or two hours pass. A kid under 13, or one with no birthday saved, is never offered it.</li>
        <li><strong>Face ID.</strong> Apple handles it. Codaze only learns whether the check passed.</li>
        <li><strong>Voice notes.</strong> They stay on your phone and aren&rsquo;t uploaded.</li>
        <li><strong>Reminders.</strong> Swap, check-in, ritual and weekly reminders are scheduled on your phone and don&rsquo;t pass through a server.</li>
        <li><strong>Messages you send.</strong> When Codaze opens Messages or Mail so you can text your coparent, the message goes through your phone&rsquo;s own app. We don&rsquo;t receive or keep it.</li>
      </ul>

      <h2 id="push">Notifications from the other parent</h2>
      <p>
        When someone you share a plan with does something that touches your day, our server sends your phone a notification: they&rsquo;re running late, they asked for a change or made one, a swap with you is on the way, at its place or done, or a job on an event was given, done or can&rsquo;t be done. A notification carries first names and times, and the event&rsquo;s title when it&rsquo;s about an event. It never carries a note, a reason or a mood, and it names a place only for a swap in progress. On an iPhone that supports it, a swap in progress shows on your lock screen as a Live Activity instead, sent through Apple. Nothing is sent about your own actions, and nothing is sent to bring you back to the app.
      </p>
      <p>
        These are delivered through Expo&rsquo;s push service and Apple&rsquo;s. To do that, each receives your phone&rsquo;s push token and the text of the notification. You can turn notifications off in Settings, and the optional kinds off in Codaze under Me.
      </p>

      <h2 id="waitlist">The waitlist</h2>
      <p>
        If you join the waitlist on alldaze.studio/codaze, we keep your email address, your answer to whether your coparent uses a coparenting app (if you give one), and when you signed up. We use the email once, to tell you Codaze is in the App Store. The answer helps us plan; it&rsquo;s never linked to an account.
      </p>
      <p>
        The list is stored with Supabase. We delete it once the launch email has gone out, and sooner for anyone who asks at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>

      <h2 id="use">How we use it</h2>
      <p>We use your data to run Codaze: to show it to you, keep it in step, back it up, send sign-in and password emails, and answer you when you write to support.</p>
      <p>We don&rsquo;t use it for advertising, we don&rsquo;t build profiles about you, and we don&rsquo;t use it to train AI models. Codaze has no analytics or advertising tools inside the app.</p>

      <h2 id="who">Who can see it</h2>
      <p>Until you invite someone, only you can see your data.</p>
      <p>Once your coparent accepts an invite, you both see what&rsquo;s on your shared plan: the rhythm and every swap, exchange spots, the swap checklist, guidelines, your kids&rsquo; events (with who takes, who picks up and who&rsquo;s going), Activity (what happened, with times) and the changes either of you asks for. Each of you keeps your own name and color for each kid.</p>
      <p>Once your partner accepts an invite, they see the plan you share with them: its kids, activities and pickups, places, guidelines and Activity for those kids. They never see a plan you share with a coparent.</p>
      <p>An event shows its Going list to everyone on it, by first name. A helper you give a job to on an event shows to the other parent by first name.</p>
      <p>One thing widens that, and only if you turn it on, kid by kid: <strong>Also helps with</strong> on your partner&rsquo;s profile. Your partner then also sees when that kid is home with you, your events on those days, a pickup you hand them, the name and color you use for that kid, and the other parent&rsquo;s first name. Nothing else of that plan. Turn it off and it stops at once.</p>
      <p>Your Journal, check-ins, promises and rituals are only yours. Your coparent can&rsquo;t see them, and neither can anyone you add to a plan.</p>
      <p>One kind of ritual is different, and only when you choose it: a ritual you share on a plan. The other person on that plan sees what you agreed &mdash; its name, the kids, who does it, the days and the time &mdash; and it starts only once they agree. They never see whether or when you did it; that stays in your Journal, as theirs stays in their own.</p>
      <p>If either of you ends the pact or deletes your account, each keeps a copy of the shared plan as it stood. Neither keeps anything of the other&rsquo;s Journal, which was never shared.</p>
      <p>We rely on a few providers to run the service. They handle data only to provide their service to us:</p>
      <ul>
        <li><strong>Supabase</strong> hosts the database, file storage and sign-in, sends account emails, and stores the waitlist.</li>
        <li><strong>Apple</strong> distributes the app through the App Store, delivers notifications to your iPhone, finds the places you search for, works out the route and driving time to a Live Swap, and draws the maps in the app and on a swap&rsquo;s link. Apple&rsquo;s own privacy policy covers what Apple collects.</li>
        <li><strong>Expo</strong> passes notifications from our server to Apple. It receives your phone&rsquo;s push token and the notification&rsquo;s text.</li>
        <li><strong>Expo</strong> also delivers app updates. When you open Codaze it asks Expo whether a newer version of the app&rsquo;s code is available. That request includes your phone&rsquo;s platform, the app&rsquo;s version and a random id made by this install. It does not include your account or anything you have entered.</li>
        <li><strong>Hostinger</strong> hosts these web pages.</li>
      </ul>
      <p>
        <strong>Legal requests.</strong> We disclose data only when a valid legal process requires it, such as a subpoena or court order. We read each request narrowly, and we tell you about it first unless the law or the order forbids it. A request from the other parent, or their lawyer, without such a process gets no data.
      </p>

      <h2 id="kids">Kids&rsquo; information</h2>
      <p>
        Codaze is for adults. It isn&rsquo;t directed at children, and we don&rsquo;t knowingly collect information from children under 13. Parents add information about their own kids, and can change or delete it at any time. If you believe a child has created an account, write to us and we&rsquo;ll delete it. The page a swap&rsquo;s text links to can be opened by a kid. It asks for no account and no name, and only a kid of 13 or older, by the birthday a parent saved, is offered <strong>Share my location</strong> there; a kid under 13, or one with no birthday saved, is never asked for a location.
      </p>

      <h2 id="keep">How long we keep it, and deleting it</h2>
      <p>We keep your data while your account exists. You can delete any item in the app at any time.</p>
      <p>
        To delete everything, tap your initial at the top of Today to open <strong>Me</strong>, then tap <strong>Delete account</strong> at the bottom. That removes your account and the data listed above, including Journal photos, your photo and your kids&rsquo; photos, from our service straight away, and clears Codaze&rsquo;s photos and voice notes from your phone. A plan you share with another parent stays with them, as Codaze tells you before you confirm. Copies in our hosting provider&rsquo;s backups are removed as those backups expire.
      </p>

      <h2 id="security">Security</h2>
      <p>
        Access rules on the database limit each account to its own data, and Journal photos, your photo and your kids&rsquo; photos sit in private storage that only your account can open. Sign-in uses your email and password, with optional Face ID on your phone. No system is perfect; if we learn of a breach that affects your data, we&rsquo;ll tell you.
      </p>

      <h2 id="rights">Your choices</h2>
      <ul>
        <li>See and correct your data in the app.</li>
        <li>Delete items, or your whole account, in the app.</li>
        <li>Ask us for a copy of your data, or ask any question about it, by email. We&rsquo;ll answer within 30 days.</li>
      </ul>
      <p>Depending on where you live, privacy laws may give you these rights. We honour them for everyone.</p>

      <h2 id="changes">Changes to this policy</h2>
      <p>When this policy changes, we update the date at the top. If a change affects what we collect or who can see it, we&rsquo;ll tell you in the app before it takes effect.</p>

      <h2 id="contact">Contact</h2>
      <p>
        {LEGAL_ENTITY}, doing business as AllDazeWork · Atlanta, Georgia · <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      </p>
      <p>
        See also the <Link href="/codaze/terms">Terms of Use</Link> and <Link href="/codaze/support">Support</Link>.
      </p>
    </article>
  );
}

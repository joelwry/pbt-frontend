import Image from "next/image";

export function SubscriptionPageBanner() {
  return (
    <section className="relative isolate overflow-hidden rounded-2xl border border-sky-100 bg-gradient-to-r from-[#F1F8FF] via-white to-[#EAF5FF] px-5 py-5 shadow-sm sm:px-7 sm:py-6">
      <div className="absolute inset-y-0 right-0 hidden w-[56%] md:block">
        <Image
          src="/brand/subscription-people.jpg"
          alt="Property business training members collaborating"
          fill
          priority
          sizes="56vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#F1F8FF] via-[#F1F8FF]/45 to-transparent" />
      </div>
      <div className="relative z-10 max-w-xl">
        <div className="mb-4 flex items-center gap-3">
          <Image src="/brand/pbt-logo.jpg" alt="PBT Property Business Training" width={58} height={58} className="h-14 w-14 rounded-lg object-contain" />
          <span className="h-12 w-px bg-[#0B3C83]/40" />
          <p className="max-w-[12rem] text-sm font-extrabold leading-tight text-[#082D70] sm:text-base">Property<br />Business Training</p>
        </div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#082D70] sm:text-4xl">My Subscription</h1>
        <p className="mt-1 text-sm font-medium text-[#153B75] sm:text-base">Manage your plan, billing and Client ID</p>
      </div>
      <div className="pointer-events-none absolute -bottom-10 -left-8 h-14 w-[110%] -rotate-2 bg-gradient-to-r from-[#0875D8] via-[#19B8EA] to-[#F6CF15] opacity-90" />
    </section>
  );
}

"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getFounderLocaleData } from "@/utils/founderTranslations";

export default function FaisalSalemProfile() {
  const locale = (usePathname() || "/en").split("/")[1] || "en";
  const { dict, isRtl } = getFounderLocaleData(locale);
  const person = dict.faisalSalem;
  return <main dir={isRtl ? "rtl" : "ltr"} className="min-h-screen bg-[#05070b] px-6 py-24 text-white">
    <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[360px_1fr]">
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl"><Image src="/team/faisal-salem.webp" alt={person.name} fill priority className="object-cover" /></div>
      <section><p className="text-sm font-bold uppercase tracking-widest text-violet-300">Safi Academy · {person.role}</p><h1 className="mt-4 text-5xl font-black">{person.name}</h1><p className="mt-8 max-w-2xl text-lg leading-8 text-white/70">{person.bio}</p><a className="mt-6 inline-block text-violet-200 underline" href="mailto:legal@safipay.net">legal@safipay.net</a><Link className="mt-10 block text-violet-200" href={`/${locale}/about`}>← {dict.common.backLink}</Link></section>
    </div>
  </main>;
}

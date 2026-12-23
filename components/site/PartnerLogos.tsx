import Image from 'next/image';
import { PARTNERS } from '@/app/lib/site';

export default function PartnerLogos({ names = false }: { names?: boolean }) {
  return (
    <ul className={`grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 ${names ? 'gap-y-10' : ''}`}>
      {PARTNERS.map(p => (
        <li key={p.name}>
          {/* Two of the logos were made on black, so they keep a black tile. */}
          <div className={`flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg border border-line ${p.dark ? 'bg-black' : 'bg-white'}`}>
            <Image src={p.logo} alt={names ? '' : p.name} width={220} height={220} sizes="220px" className="h-[86%] w-auto object-contain" />
          </div>
          {names && <p className="mt-3 font-medium leading-snug">{p.name}</p>}
        </li>
      ))}
    </ul>
  );
}

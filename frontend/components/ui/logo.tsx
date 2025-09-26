// components/ui/Logo.tsx
import Link from 'next/link'
import Image from 'next/image'
import LogoImg from '@/public/images/Logo_InvestHubOff.png'

export default function Logo() {
  return (
    <Link className="block" href="/">
      <Image
        src={LogoImg}
        alt="Logo"
        width={150}
        height={150}
        priority
      />
    </Link>
  )
}

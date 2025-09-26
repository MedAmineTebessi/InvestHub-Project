export const metadata = {
  title: 'Sign Up - InvestHub',
  description: 'Page description',
}

import Link from 'next/link'
import AuthHeader from '../auth-header'
import AuthImage from '../auth-image'
import SignUpForm from './SignUpForm'

export default function SignUp() {
  return (
    <main className="bg-white dark:bg-gray-900">

      <div className="relative md:flex">

        {/* Content */}
        <div className="md:w-1/2">
          <div className="min-h-[100dvh] h-full flex flex-col after:flex-1">

            <AuthHeader />

   
              <SignUpForm />
          

           

          </div>
        </div>

        <AuthImage />

      </div>

    </main>
  )
}

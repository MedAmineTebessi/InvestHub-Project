import Logo from "@/components/ui/logo";

export default function AuthHeader() {
  return (
    <div className="flex-1">
      <div className="relative h-32">
        <div className="absolute inset-0 h-65 flex items-center justify-center r-50 px-4 sm:px-6 lg:px-8">
          <Logo />
        </div>
      </div>
    </div>
  );
}

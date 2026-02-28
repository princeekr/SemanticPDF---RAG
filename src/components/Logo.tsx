import logoSrc from '@/assets/logo.png';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
}

const sizeMap = { sm: 'w-7 h-7', md: 'w-9 h-9', lg: 'w-12 h-12', xl: 'w-16 h-16' };
const textMap = { sm: 'text-sm', md: 'text-base', lg: 'text-lg', xl: 'text-xl' };

const Logo = ({ size = 'md', showText = true }: LogoProps) => (
  <div className="flex items-center gap-2.5">
    <img src={logoSrc} alt="SemanticPDF" className={`${sizeMap[size]} rounded-xl object-contain`} />
    {showText && <span className={`${textMap[size]} font-display font-semibold text-foreground`}>SemanticPDF</span>}
  </div>
);

export default Logo;

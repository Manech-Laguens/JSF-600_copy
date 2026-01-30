 
export default function Home() {
  return (
    <div className="min-h-screen bg-white/5">
      <div className="max-w-7xl mx-auto px-6 md:px-16 pt-16 md:pt-28 pb-24 flex flex-col items-center gap-6 md:gap-8">
        {/* Header */}
        <h1 className="text-4xl md:text-6xl font-bold text-white text-center font-['Inter'] leading-tight">
          discordeux
        </h1>
        
        <p className="text-lg md:text-2xl font-medium text-black/60 text-center font-['Inter'] max-w-4xl">
          Comme discord mais en moins bien
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col md:flex-row justify-center items-center gap-3 md:gap-4 w-full md:w-auto">
          <button className="w-full md:w-auto px-4 py-3 bg-white rounded-xl text-black text-base md:text-lg font-medium font-['Inter'] hover:bg-gray-100 transition-colors">
            S'inscrire
          </button>
          <button className="w-full md:w-auto px-4 py-3 rounded-xl border-2 border-white/20 text-white text-base md:text-lg font-medium font-['Inter'] hover:bg-white/10 transition-colors">
            Se Connecter
          </button>
        </div>

        {/* Hero Image */}
        <img 
          className="w-full max-w-[922px] h-auto aspect-[922/599] rounded-2xl md:rounded-[32px] shadow-lg border-4 md:border-8 border-white mt-4 md:mt-6" 
          src="https://placehold.co/922x599"  
          alt="Hero"
        />

        {/* Feature Section */}
        <div className="w-full max-w-6xl px-6 md:px-16 py-16 md:py-28 flex flex-col lg:flex-row justify-start items-center gap-8 md:gap-16">
          <div className="flex-1 flex flex-col justify-center items-start gap-8 md:gap-12">
            <div className="flex flex-col gap-4 md:gap-6">
              <h2 className="text-2xl md:text-4xl font-bold text-black font-['Inter'] leading-tight">
                Regardez on a mis un truc en plus
              </h2>
              <p className="text-base md:text-lg font-medium text-black/60 font-['Inter'] leading-relaxed">
                Ça fait vachement pro vous trouvez pas ? En tout cas nous on pense que ça fait vraiment beau. Ça donne un effet travaillé etou. C'est belle hein?
              </p>
            </div>
            <button className="px-4 py-3 bg-black rounded-xl text-white text-base md:text-lg font-medium font-['Inter'] hover:bg-gray-800 transition-colors">
              Oui chef
            </button>
          </div>
          <img 
            className="flex-1 w-full max-w-[480px] h-auto aspect-[480/432] rounded-2xl object-cover" 
            src="https://placehold.co/480x432" 
            alt="Feature"
          />
        </div>

        {/* Footer */}
        <footer className="w-full bg-white/80 border-t border-black/10 px-6 md:px-16 py-12 md:py-16 mt-auto">
          <div className="max-w-6xl mx-auto flex flex-col lg:flex-row justify-start items-start gap-12 lg:gap-28">
            {/* Brand Section */}
            <div className="flex flex-col gap-6 flex-1">
              <div className="flex items-center gap-2">
                <img 
                  className="w-8 h-8 rounded-lg" 
                  src="https://placehold.co/32x32" 
                  alt="Logo"
                />
                <span className="text-lg md:text-xl font-semibold text-black font-['Inter']">
                  M.E.C
                </span>
              </div>
              <p className="text-base font-medium text-black/60 font-['Inter']">
                On a mis un footer pour faire genre mais on a vraiment fait le stricte nécessaire
              </p>
            </div>

            {/* Social Section */}
            <div className="flex flex-col gap-2.5">
              <p className="text-base font-medium text-black/60 font-['Inter'] max-w-xs">
                D'ailleurs les logos n'amennent nulle part
              </p>
              <div className="flex items-center gap-4 md:gap-6">
                <div className="w-6 h-6 bg-black/40 rounded" />
                <div className="w-6 h-6 bg-white rounded border border-black/10" />
                <div className="w-6 h-6 bg-black/40 rounded" />
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
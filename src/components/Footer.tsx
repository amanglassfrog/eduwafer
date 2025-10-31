import { FaInstagram, FaPinterest, FaXTwitter, FaFacebookF } from 'react-icons/fa6'

export default function Footer() {
  return (
    <footer className="bg-slate-950 border-t border-white/10">
      <div className="container mx-auto px-6 py-12 grid gap-10 md:grid-cols-3 text-gray-300">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500" />
            <span className="text-white font-bold text-lg">Eduwafer</span>
          </div>
          <p className="text-sm text-gray-400 max-w-sm">
            Personalized AI-powered study plans, smart question banks, and 24/7 doubt solving to help you ace your CBSE boards.
          </p>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-3">Company</h4>
          <ul className="space-y-2 text-sm">
            <li><a className="hover:text-white" href="#">About Us</a></li>
            <li><a className="hover:text-white" href="#">Terms & Conditions</a></li>
            <li><a className="hover:text-white" href="#">Privacy Policy</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-3">Follow</h4>
          <div className="flex gap-3">
            <a aria-label="X (Twitter)" className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center" href="#"><FaXTwitter /></a>
            <a aria-label="Facebook" className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center" href="#"><FaFacebookF /></a>
            <a aria-label="Instagram" className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center" href="#"><FaInstagram /></a>
            <a aria-label="Pinterest" className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center" href="#"><FaPinterest /></a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-4">
        <div className="container mx-auto px-6 text-xs text-gray-400 flex flex-col md:flex-row items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} Eduwafer. All rights reserved.</span>
          <span>Powered by <span className="text-white font-semibold">Glassfrog Technologies</span></span>
        </div>
      </div>
    </footer>
  )
}

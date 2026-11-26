import './hourglass.css'
import { Layer as Part } from './SavingsUI'
import MosqueRear from '../../assets/figma/savings/intro-mosque-rear.svg'
import MosqueFront from '../../assets/figma/savings/intro-mosque-front.svg'
import GroundShadow from '../../assets/figma/savings/hg-ground-shadow.svg'
import BottomRim from '../../assets/figma/savings/hg-bottom-rim.svg'
import Glass from '../../assets/figma/savings/hg-glass.svg'
import CoinBottomLeft from '../../assets/figma/savings/hg-coin-bottom-left.svg'
import CoinBottomRight from '../../assets/figma/savings/hg-coin-bottom-right.svg'
import CoinTilted from '../../assets/figma/savings/hg-coin-tilted.svg'
import CoinTopPile from '../../assets/figma/savings/hg-coin-top-pile.svg'
import CoinFalling from '../../assets/figma/savings/hg-coin-falling.svg'
import TopRim from '../../assets/figma/savings/hg-top-rim.svg'
import CoinLooseBack from '../../assets/figma/savings/hg-coin-loose-back.svg'
import CoinLooseFront from '../../assets/figma/savings/hg-coin-loose-front.svg'

/**
 * "Time builds wealth": an hourglass filling with coins in front of a
 * mosque silhouette (Figma 36968:14260). The coins loop every 3.2s.
 */
export default function HourglassIllustration() {
  return (
    <div className="relative h-[191.667px] w-[230px] shrink-0" aria-hidden>
      <div className="absolute inset-0 overflow-hidden" style={{ perspective: 750 }}>
        {/* Mosque backdrop */}
        <div className="absolute left-[26.35px] top-[31.15px] h-[124.583px] w-[182.083px] overflow-hidden">
          <Part inset="11.54% 4.74% 0 4.74%" src={MosqueRear} />
          <Part inset="31.3% 19.58% -12.84% 42.65%" src={MosqueFront} />
        </div>

        <Part inset="73.25% 19.79% 16.75% 31.04%" src={GroundShadow} />
        <Part inset="67.75% 36.67% 17.75% 27.08%" src={BottomRim} bleed="-1.47% -0.49% -1.46% -0.49%" />
        <Part inset="25% 39.79% 23.25% 30.21%" src={Glass} bleed="-0.41% -0.59%" />

        {/* Coins in the bottom of the glass */}
        <Part inset="67.25% 52.08% 25% 32.92%" src={CoinBottomLeft} bleed="-2.58% -1.1% -2.58% -1.12%" />
        <Part inset="67.5% 41.67% 25.25% 45.42%" src={CoinBottomRight} bleed="-2.76% -1.28% -2.76% -1.3%" />
        <Part inset="64.25% 47.71% 28% 37.29%" src={CoinBottomLeft} bleed="-2.58% -1.1% -2.58% -1.12%" />
        <Part inset="58.19% 44.41% 27.69% 44.21%" src={CoinTilted} bleed="0 -1.47% 0 0" className="hg-loop hg-tilted" />
        <Part inset="60.75% 50.21% 32.75% 37.71%" src={CoinTopPile} bleed="-3.08% -1.39% -3.08% -1.37%" className="hg-loop hg-pile" />

        <Part inset="45.57% 52.39% 45.07% 41.81%" src={CoinFalling} bleed="0 -2.89% 0 0" className="hg-loop hg-falling" />
        <Part inset="16.5% 36.67% 68.75% 27.08%" src={TopRim} bleed="-1.44% -0.49%" />

        <Part inset="69.25% 20.42% 22.25% 65.83%" src={CoinLooseBack} bleed="-2.5% -1.3% -2.5% -1.28%" className="hg-loop hg-loose-back" />
        <Part inset="74.5% 25.83% 16.5% 59.17%" src={CoinLooseFront} bleed="-2.36% -1.17% -2.36% -1.19%" className="hg-loop hg-loose-front" />
      </div>
    </div>
  )
}

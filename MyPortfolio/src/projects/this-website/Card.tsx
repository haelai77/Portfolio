import Sketch from '@components/ProjectSketches/Sketch'
import { site } from './site'

const Card = ({ playing }: { playing: boolean }) => <Sketch draw={site} playing={playing} />

export default Card

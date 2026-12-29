import Sketch from '@components/ProjectSketches/Sketch'
import { drawing } from './drawing'

const Card = ({ playing }: { playing: boolean }) => <Sketch draw={drawing} playing={playing} />

export default Card

import Sketch from '@components/ProjectSketches/Sketch'
import { biomarkers } from './biomarkers'

const Card = ({ playing }: { playing: boolean }) => <Sketch draw={biomarkers} playing={playing} />

export default Card

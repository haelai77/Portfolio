import moving from './images/ant-cars-moving.webp'
import still from './images/ant-cars.webp'

const Card = ({ playing }: { playing: boolean }) => <img src={playing ? moving : still} alt="" />

export default Card

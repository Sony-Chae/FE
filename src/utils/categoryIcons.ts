import baby from '@/assets/categories/baby.svg'
import dairy from '@/assets/categories/dairy.svg'
import drink from '@/assets/categories/drink.svg'
import etc from '@/assets/categories/etc.svg'
import fish from '@/assets/categories/fish.svg'
import grain from '@/assets/categories/grain.svg'
import kimchi from '@/assets/categories/kimchi.svg'
import meat from '@/assets/categories/meat.svg'
import noodle from '@/assets/categories/noodle.svg'
import sauce from '@/assets/categories/sauce.svg'
import snack from '@/assets/categories/snack.svg'

/** 대분류 id → 그림. 서버에는 그림이 없어서 화면에서 정한다. 없는 id면 CategoryGrid가 약칭을 보여 준다 */
export const CATEGORY_ICON: Record<number, string> = {
  1: snack,
  2: drink,
  3: meat,
  4: noodle,
  5: sauce,
  6: fish,
  7: dairy,
  8: kimchi,
  9: grain,
  10: baby,
  11: etc,
}

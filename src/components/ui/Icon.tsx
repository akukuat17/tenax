import swap from '@material-symbols/svg-400/outlined/swap_horiz.svg?raw'
import add from '@material-symbols/svg-400/outlined/add.svg?raw'
import arrowBack from '@material-symbols/svg-400/outlined/arrow_back.svg?raw'
import assignment from '@material-symbols/svg-400/outlined/assignment.svg?raw'
import assignmentFill from '@material-symbols/svg-400/outlined/assignment-fill.svg?raw'
import calendar from '@material-symbols/svg-400/outlined/calendar_month.svg?raw'
import calendarFill from '@material-symbols/svg-400/outlined/calendar_month-fill.svg?raw'
import chevron from '@material-symbols/svg-400/outlined/chevron_right.svg?raw'
import copy from '@material-symbols/svg-400/outlined/content_copy.svg?raw'
import edit from '@material-symbols/svg-400/outlined/edit.svg?raw'
import play from '@material-symbols/svg-400/outlined/play_arrow.svg?raw'
import arrowForward from '@material-symbols/svg-400/outlined/arrow_forward.svg?raw'
import bolt from '@material-symbols/svg-400/outlined/bolt.svg?raw'
import check from '@material-symbols/svg-400/outlined/check.svg?raw'
import more from '@material-symbols/svg-400/outlined/more_horiz.svg?raw'
import trophy from '@material-symbols/svg-400/outlined/trophy.svg?raw'
import bell from '@material-symbols/svg-400/outlined/notifications.svg?raw'
import fire from '@material-symbols/svg-400/outlined/local_fire_department.svg?raw'
import clock from '@material-symbols/svg-400/outlined/schedule.svg?raw'
import person from '@material-symbols/svg-400/outlined/person.svg?raw'
import camera from '@material-symbols/svg-400/outlined/photo_camera.svg?raw'
import download from '@material-symbols/svg-400/outlined/download.svg?raw'
import upload from '@material-symbols/svg-400/outlined/upload_file.svg?raw'
import table from '@material-symbols/svg-400/outlined/table.svg?raw'
import share from '@material-symbols/svg-400/outlined/share.svg?raw'
import addPhoto from '@material-symbols/svg-400/outlined/add_photo_alternate.svg?raw'
import close from '@material-symbols/svg-400/outlined/close.svg?raw'
import dark from '@material-symbols/svg-400/outlined/dark_mode.svg?raw'
import del from '@material-symbols/svg-400/outlined/delete.svg?raw'
import fitness from '@material-symbols/svg-400/outlined/fitness_center.svg?raw'
import fitnessFill from '@material-symbols/svg-400/outlined/fitness_center-fill.svg?raw'
import home from '@material-symbols/svg-400/outlined/home.svg?raw'
import homeFill from '@material-symbols/svg-400/outlined/home-fill.svg?raw'
import down from '@material-symbols/svg-400/outlined/keyboard_arrow_down.svg?raw'
import up from '@material-symbols/svg-400/outlined/keyboard_arrow_up.svg?raw'
import light from '@material-symbols/svg-400/outlined/light_mode.svg?raw'
import menu from '@material-symbols/svg-400/outlined/menu.svg?raw'
import search from '@material-symbols/svg-400/outlined/search.svg?raw'
import chart from '@material-symbols/svg-400/outlined/show_chart.svg?raw'
import globe from '@material-symbols/svg-400/outlined/language.svg?raw'
import timer from '@material-symbols/svg-400/outlined/timer.svg?raw'

/** Material Symbols Outlined sebagai SVG: ikut terbundel, jadi jalan offline. */
const ICONS = {
  share, addPhoto, person, camera, download, upload, table, bell, fire, clock, arrowForward, bolt, check, more, trophy, copy, edit, play, plus: add, chevron, back: arrowBack, list: assignment, listFill: assignmentFill, calendar, calendarFill,
  close, moon: dark, trash: del, barbell: fitness, barbellFill: fitnessFill, home, homeFill,
  swap, globe, down, up, sun: light, menu, search, chart, timer,
}

export type IconName = keyof typeof ICONS

export function Icon({ name, className = 'size-6' }: { name: IconName; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`ikon inline-block shrink-0 fill-current [&>svg]:size-full ${className}`}
      dangerouslySetInnerHTML={{ __html: ICONS[name] }}
    />
  )
}

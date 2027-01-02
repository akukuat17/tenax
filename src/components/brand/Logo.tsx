import { useSettings } from '../../context/SettingsContext'

const MARKS = {
  barbel: {
    viewBox: '218.5 140 600 600',
    d: 'M326 292H480C490 293 496 298 502 304L510 312Q513.5 315.5 513.5 322V589L461 534V368Q460 354 446 353H397Q386 353 380 346Z M713 292H563C553 293 547 298 541 304L533 312Q529.5 315.5 529.5 322V589L582 534V368Q583 354 597 353H642Q653 353 659 346Z M357 396H431V431H357Z M609 396H680V431H609Z M323 337H335Q344 337 344 346V482Q344 491 335 491H323Q314 491 314 482V346Q314 337 323 337Z M702 337H714Q723 337 723 346V482Q723 491 714 491H702Q693 491 693 482V346Q693 337 702 337Z M280 366H294Q302 366 302 374V455Q302 463 294 463H280Q272 463 272 455V374Q272 366 280 366Z M743 366H757Q765 366 765 374V455Q765 463 757 463H743Q735 463 735 455V374Q735 366 743 366Z',
  },
  panah: {
    viewBox: '957 137 600 600',
    d: 'M1062 353L1259.5 242L1451.5 349V411L1259.5 301L1062 415Z M1062 451L1259.5 337L1451.5 447V509L1297 420V650L1222 595V420L1062 513Z',
  },
}

/** Lambang mengikuti warna aksen yang dipilih di Tampilan. */
export function Logo() {
  const { settings } = useSettings()
  const mark = MARKS[settings.appIcon] ?? MARKS.barbel
  return (
    <span className="flex items-center gap-2">
      <svg viewBox={mark.viewBox} aria-hidden="true" className="size-9 rounded-[23%] bg-accent fill-on-accent">
        <path d={mark.d} />
      </svg>
      <span className="text-xl font-extrabold tracking-tight">tenax</span>
    </span>
  )
}

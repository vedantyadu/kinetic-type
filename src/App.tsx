import {
  createContext,
  createRef,
  useContext,
  useEffect,
  useState,
} from 'react'
import './App.css'

type KineticContextType = {
  cursorPosition: {
    x: number
    y: number
  }
}

const KineticContext = createContext<KineticContextType | undefined>(undefined)

function App() {
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const updateMousePosition = (e: MouseEvent) => {
      setCursorPosition({ x: e.clientX, y: e.clientY })
    }

    window.addEventListener('mousemove', updateMousePosition)

    return () => {
      window.removeEventListener('mousemove', updateMousePosition)
    }
  }, [])

  return (
    <KineticContext.Provider value={{ cursorPosition }}>
      <div className='kinetic-container'>
        <div className='kinetic-row'>
          <KineticSpan>K</KineticSpan>
          <KineticSpan>i</KineticSpan>
          <KineticSpan>n</KineticSpan>
          <KineticSpan>e</KineticSpan>
          <KineticSpan>t</KineticSpan>
          <KineticSpan>i</KineticSpan>
          <KineticSpan>c</KineticSpan>
        </div>
        <div className='kinetic-row'>
          <KineticSpan>T</KineticSpan>
          <KineticSpan>y</KineticSpan>
          <KineticSpan>p</KineticSpan>
          <KineticSpan>e</KineticSpan>
        </div>
      </div>
    </KineticContext.Provider>
  )
}

function KineticSpan({
  children,
  style,
  activationDistance = 100,
  minimumFontWeight = 100,
  maximumFontWeight = 900,
  maximumScale = 1.5,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  activationDistance?: number
  minimumFontWeight?: number
  maximumFontWeight?: number
  maximumScale?: number
}) {
  const { cursorPosition } = useContext(KineticContext) as KineticContextType
  const spanRef = createRef<HTMLSpanElement>()
  const [distance, setDistance] = useState<number>(Infinity)

  useEffect(() => {
    const span = spanRef.current
    if (!span) return

    const getDistance = (x: number, y: number) => {
      const rect = span.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      return Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2)
    }

    setDistance(getDistance(cursorPosition.x, cursorPosition.y))
  }, [cursorPosition, spanRef])

  const scale = Math.max(
    1 +
      ((maximumScale - 1) * (activationDistance - distance)) /
        activationDistance,
    1,
  )

  const fontWeight = Math.max(
    minimumFontWeight +
      ((maximumFontWeight - minimumFontWeight) *
        (activationDistance - distance)) /
        activationDistance,
    minimumFontWeight,
  )

  return (
    <span
      ref={spanRef}
      style={{
        transform: `scale(${scale})`,
        fontWeight,
        ...style,
      }}
      {...props}
    >
      {children}
    </span>
  )
}

export default App

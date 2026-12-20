import { useEffect, useRef, useState } from 'react'
import { Canvas, Rect, Circle, FabricText, FabricImage } from 'fabric'
import {
  Download, Undo2, Redo2, Type, Square, Circle as CircleIcon,
  ImagePlus, Trash2, Palette, Save, Plus, LayoutTemplate
} from 'lucide-react'

type Design = {
  id: string
  name: string
  color: string
}

const templates: Design[] = [
  { id: '1', name: 'Instagram Post', color: '#fce7f3' },
  { id: '2', name: 'Business Flyer', color: '#dbeafe' },
  { id: '3', name: 'Event Poster', color: '#dcfce7' },
  { id: '4', name: 'Creative Story', color: '#fef3c7' },
]

export default function App() {
  const canvasElement = useRef<HTMLCanvasElement>(null)
  const canvasRef = useRef<Canvas | null>(null)
  const [selectedColor, setSelectedColor] = useState('#7c3aed')
  const [background, setBackground] = useState('#ffffff')
  const [designName, setDesignName] = useState('Untitled Design')
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)

  useEffect(() => {
    if (!canvasElement.current) return

    const canvas = new Canvas(canvasElement.current, {
      width: 600,
      height: 420,
      backgroundColor: '#ffffff',
      preserveObjectStacking: true,
    })

    canvasRef.current = canvas

    return () => {
      canvas.dispose()
      canvasRef.current = null
    }
  }, [])

  const saveHistory = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const json = JSON.stringify(canvas.toJSON())
    setHistory(previous => {
      const updated = previous.slice(0, historyIndex + 1)
      updated.push(json)
      return updated
    })
    setHistoryIndex(previous => previous + 1)
  }

  const addText = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const text = new FabricText('Your Text Here', {
      left: 150,
      top: 150,
      fontSize: 32,
      fill: selectedColor,
      fontFamily: 'Arial',
      fontWeight: 'bold',
    })

    canvas.add(text)
    canvas.setActiveObject(text)
    canvas.renderAll()
    saveHistory()
  }

  const addRectangle = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = new Rect({
      left: 150,
      top: 100,
      width: 180,
      height: 120,
      fill: selectedColor,
      rx: 12,
      ry: 12,
    })

    canvas.add(rect)
    canvas.setActiveObject(rect)
    canvas.renderAll()
    saveHistory()
  }

  const addCircle = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const circle = new Circle({
      left: 180,
      top: 120,
      radius: 60,
      fill: selectedColor,
    })

    canvas.add(circle)
    canvas.setActiveObject(circle)
    canvas.renderAll()
    saveHistory()
  }

  const deleteSelected = () => {
    const canvas = canvasRef.current
    const selected = canvas?.getActiveObject()

    if (!canvas || !selected) return

    canvas.remove(selected)
    canvas.discardActiveObject()
    canvas.renderAll()
    saveHistory()
  }

  const undo = async () => {
    if (historyIndex <= 0) return

    const nextIndex = historyIndex - 1
    const canvas = canvasRef.current
    if (!canvas) return

    await canvas.loadFromJSON(JSON.parse(history[nextIndex]))
    canvas.renderAll()
    setHistoryIndex(nextIndex)
  }

  const redo = async () => {
    if (historyIndex >= history.length - 1) return

    const nextIndex = historyIndex + 1
    const canvas = canvasRef.current
    if (!canvas) return

    await canvas.loadFromJSON(JSON.parse(history[nextIndex]))
    canvas.renderAll()
    setHistoryIndex(nextIndex)
  }

  const changeBackground = (color: string) => {
    setBackground(color)
    const canvas = canvasRef.current
    if (!canvas) return

    canvas.backgroundColor = color
    canvas.renderAll()
    saveHistory()
  }

  const uploadImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()

    reader.onload = async () => {
      const canvas = canvasRef.current
      if (!canvas || typeof reader.result !== 'string') return

      const image = await FabricImage.fromURL(reader.result)

      image.scaleToWidth(250)
      image.set({ left: 150, top: 100 })

      canvas.add(image)
      canvas.setActiveObject(image)
      canvas.renderAll()
      saveHistory()
    }

    reader.readAsDataURL(file)
    event.target.value = ''
  }

  const exportDesign = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const link = document.createElement('a')
    link.download = `${designName.replace(/\s+/g, '-').toLowerCase()}.png`
    link.href = canvas.toDataURL({
      format: 'png',
      multiplier: 2,
    })
    link.click()
  }

  const saveDesign = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    localStorage.setItem(
      'creatify-design',
      JSON.stringify({
        name: designName,
        data: canvas.toJSON(),
      }),
    )

    alert('Your design has been saved!')
  }

  const loadTemplate = (template: Design) => {
    const canvas = canvasRef.current
    if (!canvas) return

    canvas.clear()
    canvas.backgroundColor = template.color
    setBackground(template.color)
    setDesignName(template.name)

    const heading = new FabricText(template.name, {
      left: 100,
      top: 140,
      fontSize: 36,
      fill: '#1e1b4b',
      fontWeight: 'bold',
    })

    canvas.add(heading)
    canvas.renderAll()
    saveHistory()
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">C</div>
          <span>Creatify</span>
        </div>

        <input
          className="design-name"
          value={designName}
          onChange={event => setDesignName(event.target.value)}
          aria-label="Design name"
        />

        <div className="top-actions">
          <button onClick={undo} title="Undo">
            <Undo2 size={18} />
          </button>
          <button onClick={redo} title="Redo">
            <Redo2 size={18} />
          </button>
          <button className="save-button" onClick={saveDesign}>
            <Save size={16} /> Save
          </button>
          <button className="export-button" onClick={exportDesign}>
            <Download size={16} /> Export
          </button>
        </div>
      </header>

      <div className="workspace">
        <aside className="sidebar">
          <h3>Design Tools</h3>

          <button onClick={addText}>
            <Type size={19} /> Add Text
          </button>

          <button onClick={addRectangle}>
            <Square size={19} /> Rectangle
          </button>

          <button onClick={addCircle}>
            <CircleIcon size={19} /> Circle
          </button>

          <label className="tool-button">
            <ImagePlus size={19} /> Upload Image
            <input
              type="file"
              accept="image/*"
              onChange={uploadImage}
              hidden
            />
          </label>

          <button onClick={deleteSelected}>
            <Trash2 size={19} /> Delete Selected
          </button>

          <div className="sidebar-divider" />

          <h3><Palette size={17} /> Colours</h3>

          <input
            type="color"
            value={selectedColor}
            onChange={event => setSelectedColor(event.target.value)}
            className="color-picker"
            aria-label="Choose object colour"
          />

          <h3>Background</h3>

          <div className="color-options">
            {['#ffffff', '#fce7f3', '#dbeafe', '#dcfce7', '#fef3c7', '#ede9fe'].map(color => (
              <button
                key={color}
                className="color-swatch"
                style={{ backgroundColor: color }}
                onClick={() => changeBackground(color)}
                aria-label={`Set background ${color}`}
              />
            ))}
          </div>
        </aside>

        <main className="editor">
          <div className="editor-heading">
            <div>
              <h2>My Design</h2>
              <p>Create something amazing today.</p>
            </div>
            <span className="canvas-label">600 × 420 px</span>
          </div>

          <div className="canvas-area">
            <div className="canvas-wrapper">
              <canvas ref={canvasElement} />
            </div>
          </div>
        </main>

        <aside className="right-panel">
          <h3><LayoutTemplate size={18} /> Templates</h3>
          <p className="panel-description">Start with a ready-made design.</p>

          <div className="templates">
            {templates.map(template => (
              <button
                className="template-card"
                key={template.id}
                onClick={() => loadTemplate(template)}
              >
                <div
                  className="template-preview"
                  style={{ backgroundColor: template.color }}
                >
                  <div className="preview-shape" />
                  <div className="preview-line" />
                  <div className="preview-line short" />
                </div>
                <span>{template.name}</span>
              </button>
            ))}
          </div>

          <div className="panel-tip">
            <Plus size={18} />
            <p>Choose a template or start creating with the tools.</p>
          </div>
        </aside>
      </div>

      <footer className="footer">
        <span>Creatify Design Studio</span>
        <span>Made for creativity ❤️</span>
      </footer>
    </div>
  )
}

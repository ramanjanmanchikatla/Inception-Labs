import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import useCineStore from '../store/useCineStore'
import { apiGenerateStoryboard, apiGenerateStoryboardImage } from '../api'
import {
    Film, Camera, Loader2, Maximize2,
    X, Layers, RefreshCw, Clapperboard, Move,
    Trash2, Info, Upload, Sparkles, Eye, ImagePlus
} from 'lucide-react'

// ── Main Page ───────────────────────────────────────────────
export default function Storyboard() {
    const navigate = useNavigate()
    const projects = useCineStore((s) => s.projects)
    const activeProjectId = useCineStore((s) => s.activeProjectId)
    const project = projects.find((p) => p.id === activeProjectId) ?? {}
    const shotBreakdown = project.shotBreakdown ?? []

    const [panels, setPanels] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const [lightbox, setLightbox] = useState(null)
    const [regeneratingIdx, setRegeneratingIdx] = useState(null)
    const [notification, setNotification] = useState(null)

    const notify = (msg, type = 'info') => {
        setNotification({ msg, type })
        setTimeout(() => setNotification(null), 3500)
    }

    const generatePanels = async () => {
        if (!shotBreakdown.length) return
        setLoading(true)
        setError(null)
        try {
            const result = await apiGenerateStoryboard(shotBreakdown)
            setPanels(result || [])
        } catch (err) {
            console.error(err)
            setError('Failed to generate storyboard. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (shotBreakdown.length > 0 && panels.length === 0) {
            generatePanels()
        }
    }, [shotBreakdown])

    const regenerateImage = async (index) => {
        const panel = panels[index]
        if (!panel?.prompt) return
        setRegeneratingIdx(index)
        try {
            const result = await apiGenerateStoryboardImage(panel.prompt)
            if (result?.image_base64) {
                setPanels(prev => prev.map((p, i) =>
                    i === index ? { ...p, image_base64: result.image_base64 } : p
                ))
                notify('Image regenerated!', 'success')
            }
        } catch (err) {
            console.error(err)
            notify('Failed to regenerate image.', 'error')
        } finally {
            setRegeneratingIdx(null)
        }
    }

    const deletePanel = (index) => {
        setPanels(prev => prev.filter((_, i) => i !== index))
        notify('Panel removed.', 'info')
    }

    const handleUploadImage = (index) => {
        const input = document.createElement('input')
        input.type = 'file'
        input.accept = 'image/*'
        input.onchange = (e) => {
            const file = e.target.files?.[0]
            if (!file) return
            const reader = new FileReader()
            reader.onload = () => {
                const base64 = reader.result.split(',')[1]
                setPanels(prev => prev.map((p, i) =>
                    i === index ? { ...p, image_base64: base64 } : p
                ))
                notify('Image uploaded!', 'success')
            }
            reader.readAsDataURL(file)
        }
        input.click()
    }

    // Group panels by scene
    const sceneMap = {}
    panels.forEach((p) => {
        const key = p.scene_id || p.scene_title || 'unknown'
        if (!sceneMap[key]) sceneMap[key] = { title: p.scene_title, panels: [] }
        sceneMap[key].panels.push(p)
    })
    const scenes = Object.values(sceneMap)

    return (
        <div className="page-in" style={{ display: 'flex', minHeight: '100vh', background: '#0f0f0f' }}>
            <Sidebar />

            <main style={{ flex: 1, overflowY: 'auto', padding: '32px 40px 48px' }}>

                {/* Notification toast */}
                {notification && (
                    <div style={{
                        position: 'fixed', top: 24, right: 24, zIndex: 2000,
                        padding: '12px 20px', borderRadius: 10,
                        background: notification.type === 'success' ? 'rgba(34,197,94,0.9)' :
                            notification.type === 'error' ? 'rgba(239,68,68,0.9)' : 'rgba(59,130,246,0.9)',
                        color: '#fff', fontSize: 13, fontWeight: 600,
                        boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                        animation: 'slideInRight 0.3s ease',
                    }}>
                        {notification.msg}
                    </div>
                )}

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 6 }}>
                            <div style={{ width: 4, height: 26, background: 'linear-gradient(180deg,#C07840,#E8B870)', borderRadius: 2 }} />
                            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28, fontWeight: 700, color: '#F5EFE5', margin: 0 }}>
                                Storyboard
                            </h1>
                            <span style={{ marginLeft: 6, fontSize: 13, color: '#A07850' }}>— {project.title || 'Project'}</span>
                        </div>
                        <p style={{ fontSize: 13, color: '#8B7A6B', margin: '0 0 0 15px' }}>
                            AI-generated visual panels from your shot design. Click to expand, regenerate, or upload your own.
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        {panels.length > 0 && (
                            <button onClick={generatePanels} disabled={loading}
                                style={{
                                    padding: '8px 16px', borderRadius: 8,
                                    background: 'transparent', border: '1px solid rgba(192,120,64,0.3)',
                                    color: '#E8C890', fontSize: 12, fontWeight: 600, cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', gap: 5,
                                    transition: 'all 0.2s',
                                }}
                            >
                                <RefreshCw size={12} /> Regenerate All
                            </button>
                        )}
                    </div>
                </div>

                {/* Stats */}
                {panels.length > 0 && (
                    <div style={{ display: 'flex', gap: 14, marginBottom: 24 }}>
                        {[
                            { label: 'Scenes', value: scenes.length, icon: Layers },
                            { label: 'Total Shots', value: panels.length, icon: Camera },
                            { label: 'AI Images', value: panels.filter(p => p.image_base64).length, icon: Sparkles },
                        ].map(({ label, value, icon: Icon }) => (
                            <div key={label} style={{
                                padding: '10px 16px', borderRadius: 10,
                                background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.06)',
                                display: 'flex', alignItems: 'center', gap: 10,
                            }}>
                                <Icon size={14} color="#C07840" />
                                <span style={{ fontSize: 18, fontWeight: 700, color: '#F5EFE5' }}>{value}</span>
                                <span style={{ fontSize: 11, color: '#8B7A6B' }}>{label}</span>
                            </div>
                        ))}
                    </div>
                )}

                {/* Loading */}
                {loading && (
                    <div style={{ textAlign: 'center', padding: '80px 0' }}>
                        <div style={{
                            width: 64, height: 64, borderRadius: '50%',
                            background: 'linear-gradient(135deg, rgba(192,120,64,0.2), rgba(192,120,64,0.05))',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            margin: '0 auto 20px',
                        }}>
                            <Loader2 size={28} color="#C07840" style={{ animation: 'spin 1s linear infinite' }} />
                        </div>
                        <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, color: '#F5EFE5', margin: '0 0 8px' }}>
                            Generating Storyboard…
                        </h3>
                        <p style={{ fontSize: 13, color: '#8B7A6B' }}>Creating AI-generated visual panels from your shot design. This may take a moment.</p>
                    </div>
                )}

                {/* Error */}
                {error && (
                    <div style={{
                        textAlign: 'center', padding: '60px 40px',
                        background: '#1a1a1a', borderRadius: 14,
                        border: '1px solid rgba(239,68,68,0.2)',
                    }}>
                        <p style={{ color: '#ef4444', fontSize: 14 }}>{error}</p>
                        <button onClick={generatePanels} style={{
                            marginTop: 12, padding: '10px 22px', borderRadius: 8,
                            background: 'linear-gradient(135deg,#C07840,#E8A850)',
                            border: 'none', color: '#FAF7F2', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                        }}>Try Again</button>
                    </div>
                )}

                {/* Empty state */}
                {!loading && !error && shotBreakdown.length === 0 && (
                    <div style={{
                        textAlign: 'center', padding: '80px 40px',
                        background: '#1a1a1a', borderRadius: 16,
                        border: '1px solid rgba(255,255,255,0.06)',
                    }}>
                        <div style={{
                            width: 64, height: 64, borderRadius: '50%',
                            background: 'rgba(192,120,64,0.1)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            margin: '0 auto 18px',
                        }}>
                            <Camera size={28} color="#8B7A6B" />
                        </div>
                        <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 20, color: '#F5EFE5', margin: '0 0 8px' }}>
                            No Shot Data Yet
                        </h3>
                        <p style={{ fontSize: 13, color: '#8B7A6B', margin: '0 0 22px', maxWidth: 400, marginLeft: 'auto', marginRight: 'auto' }}>
                            Generate a production in Story Studio first. Your shot breakdowns will be used to create AI-powered visual storyboard panels.
                        </p>
                        <button onClick={() => navigate('/studio')}
                            style={{
                                padding: '12px 24px', borderRadius: 10,
                                background: 'linear-gradient(135deg,#C07840,#E8A850)',
                                border: 'none', color: '#FAF7F2',
                                fontSize: 13.5, fontWeight: 700, cursor: 'pointer',
                                display: 'inline-flex', alignItems: 'center', gap: 8,
                                boxShadow: '0 3px 16px rgba(192,120,64,0.35)',
                            }}
                        >
                            <Clapperboard size={15} /> Go to Story Studio
                        </button>
                    </div>
                )}

                {/* Panels by scene */}
                {!loading && !error && scenes.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
                        {scenes.map((scene, si) => (
                            <div key={si}>
                                {/* Scene heading */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                                    <div style={{
                                        width: 28, height: 28, borderRadius: 8,
                                        background: 'linear-gradient(135deg, #C07840, #E8A850)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: 11, fontWeight: 700, color: '#FAF7F2',
                                    }}>
                                        {si + 1}
                                    </div>
                                    <h2 style={{
                                        fontFamily: 'Playfair Display, serif', fontSize: 17, fontWeight: 700,
                                        color: '#F5EFE5', margin: 0,
                                    }}>
                                        {scene.title}
                                    </h2>
                                    <span style={{
                                        padding: '2px 8px', borderRadius: 6,
                                        background: 'rgba(192,120,64,0.12)',
                                        fontSize: 10.5, fontWeight: 600, color: '#C07840',
                                    }}>
                                        {scene.panels.length} shot{scene.panels.length !== 1 ? 's' : ''}
                                    </span>
                                </div>

                                {/* Panel grid */}
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                                    gap: 16,
                                }}>
                                    {scene.panels.map((panel, pi) => {
                                        const globalIdx = panels.indexOf(panel)
                                        const isRegenerating = regeneratingIdx === globalIdx
                                        return (
                                            <PanelCard
                                                key={pi}
                                                panel={panel}
                                                isRegenerating={isRegenerating}
                                                onExpand={() => setLightbox(panel)}
                                                onRegenerate={() => regenerateImage(globalIdx)}
                                                onDelete={() => deletePanel(globalIdx)}
                                                onUpload={() => handleUploadImage(globalIdx)}
                                            />
                                        )
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {lightbox && <Lightbox panel={lightbox} onClose={() => setLightbox(null)} />}
            </main>

            <style>{`
                @keyframes spin { to { transform: rotate(360deg) } }
                @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
                @keyframes scaleIn { from { transform: scale(0.95); opacity: 0 } to { transform: scale(1); opacity: 1 } }
                @keyframes slideInRight { from { transform: translateX(100px); opacity: 0 } to { transform: translateX(0); opacity: 1 } }
                @keyframes pulse { 0%,100% { opacity: 0.4 } 50% { opacity: 0.8 } }
            `}</style>
        </div>
    )
}


// ── Single Panel Card ────────────────────────────────────────
function PanelCard({ panel, isRegenerating, onExpand, onRegenerate, onDelete, onUpload }) {
    const [hovered, setHovered] = useState(false)
    const shot = panel.shot || {}
    const hasImage = !!panel.image_base64
    const title = panel.scene_title || 'Untitled Shot'
    const description = shot.description || 'Shot panel'

    return (
        <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
                background: '#1a1a1a', borderRadius: 14, overflow: 'hidden',
                border: hovered ? '1px solid rgba(192,120,64,0.3)' : '1px solid rgba(255,255,255,0.06)',
                boxShadow: hovered ? '0 8px 32px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.1)',
                transform: hovered ? 'translateY(-3px)' : 'none',
                transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
            }}
        >
            {/* Image area */}
            <div style={{ position: 'relative', aspectRatio: '16/9', cursor: 'pointer' }} onClick={onExpand}>
                {isRegenerating ? (
                    <div style={{
                        width: '100%', height: '100%',
                        background: 'linear-gradient(135deg, #1a1510, #2a1e14)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                        <Loader2 size={28} color="#C07840" style={{ animation: 'spin 1s linear infinite' }} />
                    </div>
                ) : hasImage ? (
                    <img
                        src={`data:image/png;base64,${panel.image_base64}`}
                        alt={title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                ) : (
                    <CinematicPanel shot={shot} />
                )}

                {/* AI Generated badge */}
                {hasImage && (
                    <div style={{
                        position: 'absolute', top: 8, right: 8,
                        padding: '3px 8px', borderRadius: 4,
                        background: 'rgba(59,130,246,0.85)',
                        fontSize: 9, fontWeight: 700, color: '#fff',
                        textTransform: 'uppercase', letterSpacing: '0.05em',
                    }}>
                        AI GENERATED
                    </div>
                )}

                {/* Expand icon on hover */}
                {hovered && (
                    <div style={{
                        position: 'absolute', bottom: 8, right: 8,
                        width: 28, height: 28, borderRadius: 7,
                        background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        animation: 'fadeIn 0.2s ease',
                    }}>
                        <Maximize2 size={13} color="#E8C890" />
                    </div>
                )}
            </div>

            {/* Info area */}
            <div style={{ padding: '12px 14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                    <div style={{
                        fontSize: 13.5, color: '#F5EFE5', fontWeight: 600,
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        flex: 1, marginRight: 8,
                    }}>
                        {title}
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                        <button onClick={(e) => { e.stopPropagation(); onDelete() }}
                            title="Delete panel"
                            style={{
                                width: 26, height: 26, borderRadius: 6, border: 'none',
                                background: 'rgba(255,255,255,0.05)', cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                transition: 'background 0.2s',
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(239,68,68,0.2)'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                        >
                            <Trash2 size={12} color="#8B7A6B" />
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); onExpand() }}
                            title="View details"
                            style={{
                                width: 26, height: 26, borderRadius: 6, border: 'none',
                                background: 'rgba(255,255,255,0.05)', cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                transition: 'background 0.2s',
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(192,120,64,0.2)'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                        >
                            <Info size={12} color="#8B7A6B" />
                        </button>
                    </div>
                </div>

                <div style={{
                    fontSize: 12, color: '#8B7A6B', lineHeight: 1.5,
                    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                    marginBottom: 10,
                }}>
                    {description}
                </div>

                {/* Per-panel action buttons */}
                <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={(e) => { e.stopPropagation(); onRegenerate() }}
                        disabled={isRegenerating}
                        style={{
                            flex: 1, padding: '6px 10px', borderRadius: 7, border: 'none',
                            background: 'rgba(192,120,64,0.12)', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                            fontSize: 10.5, fontWeight: 600, color: '#C07840',
                            transition: 'all 0.2s',
                            opacity: isRegenerating ? 0.5 : 1,
                        }}
                    >
                        <Sparkles size={11} /> {hasImage ? 'Regenerate' : 'Generate'}
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); onUpload() }}
                        style={{
                            flex: 1, padding: '6px 10px', borderRadius: 7, border: 'none',
                            background: 'rgba(255,255,255,0.05)', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                            fontSize: 10.5, fontWeight: 600, color: '#8B7A6B',
                            transition: 'all 0.2s',
                        }}
                    >
                        <Upload size={11} /> Upload
                    </button>
                </div>
            </div>
        </div>
    )
}


// ── Cinematic gradient fallback panel ────────────────────────
function CinematicPanel({ shot }) {
    const toneGradients = {
        'tense': ['#1a0a0a', '#3d1515', '#5a1a1a'],
        'hopeful': ['#0a1a2a', '#1a3a5a', '#2a5a8a'],
        'melancholic': ['#0d0d1a', '#1a1a3d', '#2a2a5a'],
        'mysterious': ['#0a0a1a', '#1a1a2d', '#2d2d4a'],
        'default': ['#1a150e', '#2a1e14', '#3a2818'],
    }
    const tone = (shot.emotional_tone || '').toLowerCase()
    let colors = toneGradients.default
    for (const [k, v] of Object.entries(toneGradients)) {
        if (tone.includes(k)) { colors = v; break }
    }

    return (
        <div style={{
            width: '100%', height: '100%', position: 'relative',
            background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]}, ${colors[2]})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
            <div style={{
                textAlign: 'center', padding: '16px',
                color: 'rgba(232,200,144,0.5)', fontSize: 11,
                maxWidth: '80%',
            }}>
                <ImagePlus size={24} style={{ marginBottom: 8, opacity: 0.4 }} />
                <div>No image yet</div>
            </div>
        </div>
    )
}


// ── Lightbox Modal ───────────────────────────────────────────
function Lightbox({ panel, onClose }) {
    const shot = panel.shot || {}
    const hasImage = !!panel.image_base64

    return (
        <div
            onClick={onClose}
            style={{
                position: 'fixed', inset: 0, zIndex: 1000,
                background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(12px)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: 24, animation: 'fadeIn 0.25s ease',
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    maxWidth: 920, width: '100%', background: '#1a1a1a',
                    borderRadius: 18, overflow: 'hidden',
                    boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
                    animation: 'scaleIn 0.3s cubic-bezier(0.4,0,0.2,1)',
                }}
            >
                {/* Large image / panel */}
                <div style={{ position: 'relative' }}>
                    {hasImage ? (
                        <img
                            src={`data:image/png;base64,${panel.image_base64}`}
                            alt={panel.scene_title}
                            style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover', display: 'block' }}
                        />
                    ) : (
                        <div style={{ aspectRatio: '16/9' }}>
                            <CinematicPanel shot={shot} />
                        </div>
                    )}

                    {hasImage && (
                        <div style={{
                            position: 'absolute', top: 12, left: 12,
                            padding: '4px 10px', borderRadius: 5,
                            background: 'rgba(59,130,246,0.85)',
                            fontSize: 10, fontWeight: 700, color: '#fff',
                            textTransform: 'uppercase', letterSpacing: '0.05em',
                        }}>
                            AI GENERATED
                        </div>
                    )}

                    <button
                        onClick={onClose}
                        style={{
                            position: 'absolute', top: 12, right: 12,
                            width: 32, height: 32, borderRadius: 8,
                            background: 'rgba(0,0,0,0.6)', border: 'none',
                            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}
                    >
                        <X size={16} color="#E8C890" />
                    </button>
                </div>

                {/* Details panel */}
                <div style={{ padding: '24px 28px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                    <div>
                        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#E8C890', margin: '0 0 10px' }}>{panel.scene_title || 'Shot Details'}</h3>
                        <div style={{ fontSize: 13, color: 'rgba(232,200,144,0.7)', lineHeight: 1.7 }}>
                            {shot.description || 'No description'}
                        </div>
                        {shot.notes && (
                            <div style={{
                                marginTop: 12, padding: '8px 12px', borderRadius: 8,
                                background: 'rgba(192,120,64,0.1)',
                                fontSize: 12, color: '#C0A888', fontStyle: 'italic',
                            }}>
                                📝 {shot.notes}
                            </div>
                        )}
                    </div>
                    <div>
                        <h3 style={{ fontSize: 14, fontWeight: 700, color: '#E8C890', margin: '0 0 10px' }}>Technical</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {[
                                { label: 'Shot Type', value: shot.type, icon: Camera },
                                { label: 'Camera Angle', value: shot.camera_angle, icon: Eye },
                                { label: 'Movement', value: shot.movement, icon: Move },
                                { label: 'Lens', value: shot.lens, icon: Maximize2 },
                                { label: 'Tone', value: shot.emotional_tone, icon: Film },
                                { label: 'Duration', value: shot.duration, icon: Clapperboard },
                            ].filter(d => d.value).map(({ label, value, icon: Icon }) => (
                                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <Icon size={12} color="#8B5A28" style={{ flexShrink: 0 }} />
                                    <span style={{ fontSize: 11, color: '#8B5A28', minWidth: 80 }}>{label}</span>
                                    <span style={{ fontSize: 12, color: 'rgba(232,200,144,0.8)', fontWeight: 500 }}>{value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

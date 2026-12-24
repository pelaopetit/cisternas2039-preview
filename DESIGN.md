---
name: "Cisternas 2039 — Art Déco Nocturno (Obsidiana, Oro & Esmeralda)"
description: "Art Déco nocturnal design system for Cisternas 2039 (La Serena): deep obsidian black, brushed Art Déco gold rules and primary CTAs, deep emerald architectural regions, and a dedicated fuchsia-on-black exception for La Terapia®, paired with self-hosted Bodoni Moda and Figtree typography."
colors:
  ground: "#070708"
  surface-emerald: "#0a1411"
  surface-emerald-deep: "#0b231b"
  surface-panel: "#0d1210"
  surface-fuchsia-dark: "#10080d"
  emerald-deep: "#0b2c22"
  emerald-live: "#34d399"
  bone: "#f4efe6"
  bone-soft: "#ccc5ba"
  bone-dim: "#9e9689"
  gold: "#d4af37"
  gold-hover: "#e5c352"
  gold-ink: "#e8cb6d"
  gold-dim: "#b49236"
  fuchsia: "#c91862"
  fuchsia-hover: "#b01354"
  fuchsia-ink: "#f472b6"
  status-closed: "#8f877b"
  white: "#ffffff"
typography:
  monument-numeral:
    fontFamily: "Bodoni Moda, Georgia, Times New Roman, serif"
    fontSize: "clamp(4.5rem, 2.5rem + 7vw, 8.6rem)"
    fontWeight: 400
    lineHeight: 0.9
    letterSpacing: "-0.03em"
  display-monument:
    fontFamily: "Bodoni Moda, Georgia, Times New Roman, serif"
    fontSize: "clamp(2.15rem, 1rem + 3.6vw, 4.65rem)"
    fontWeight: 500
    lineHeight: 1.03
    letterSpacing: "-0.025em"
  display-subpage:
    fontFamily: "Bodoni Moda, Georgia, Times New Roman, serif"
    fontSize: "clamp(2.25rem, 1rem + 3.2vw, 4.1rem)"
    fontWeight: 500
    lineHeight: 1.04
    letterSpacing: "-0.022em"
  display-section:
    fontFamily: "Bodoni Moda, Georgia, Times New Roman, serif"
    fontSize: "clamp(1.9rem, 1rem + 2.2vw, 3rem)"
    fontWeight: 500
    lineHeight: 1.06
    letterSpacing: "-0.018em"
  title-directory:
    fontFamily: "Bodoni Moda, Georgia, Times New Roman, serif"
    fontSize: "clamp(1.42rem, 1rem + 1.5vw, 2.1rem)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "0em"
  title-serif:
    fontFamily: "Bodoni Moda, Georgia, Times New Roman, serif"
    fontSize: "clamp(1.32rem, 1rem + 1vw, 1.78rem)"
    fontWeight: 500
    lineHeight: 1.16
    letterSpacing: "0em"
  world-tab:
    fontFamily: "Bodoni Moda, Georgia, Times New Roman, serif"
    fontSize: "clamp(1.06rem, 0.9rem + 1.05vw, 1.72rem)"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0em"
  item-serif:
    fontFamily: "Bodoni Moda, Georgia, Times New Roman, serif"
    fontSize: "1.24rem"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "0em"
  wordmark:
    fontFamily: "Bodoni Moda, Georgia, Times New Roman, serif"
    fontSize: "1.04rem"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "0.04em"
  lead:
    fontFamily: "Figtree, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "clamp(0.95rem, 0.9rem + 0.35vw, 1.14rem)"
    fontWeight: 400
    lineHeight: 1.62
    letterSpacing: "0em"
  body-base:
    fontFamily: "Figtree, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.62
    letterSpacing: "0em"
  body:
    fontFamily: "Figtree, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0em"
  meta:
    fontFamily: "Figtree, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.84rem"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "Figtree, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.82rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.04em"
rounded:
  none: "0px"
  razor: "2px"
  full: "999px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "36px"
  band: "80px"
components:
  button-primary:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ground}"
    rounded: "{rounded.razor}"
    padding: "12px 22px"
  button-fuchsia:
    backgroundColor: "{colors.fuchsia}"
    textColor: "#ffffff"
    rounded: "{rounded.razor}"
    padding: "12px 22px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.bone}"
    rounded: "{rounded.razor}"
    padding: "12px 22px"
---

# Design System: Cisternas 2039 — Art Déco Nocturno (Obsidiana, Oro & Esmeralda)

## Overview
**Creative North Star: "El Salón Art Déco de La Serena"**

Cisternas 2039 abandona por completo el naranja/bermellón y las atmósferas rojizas para construir una identidad nocturna Art Déco sobre obsidiana profunda (`#070708`), acentos estructurales en oro cepillado (`#d4af37`, `#e8cb6d`) y bandas arquitectónicas verde esmeralda (`#0a1411`, `#0b231b`). La única excepción cromática reservada es **La Terapia®**, ejecutada con botones fucsia (`#c91862`) y tinta fucsia luminosa (`#f472b6`) sobre base negra.

## Colors
### Primary / Secondary / Neutral
- **Obsidiana Profunda** (`#070708`): fondo principal de lectura y contraste máximo.
- **Esmeralda Nocturno y Profundo** (`#0a1411` / `#0b231b` / `#0b2c22`): alternancia de bandas, bloques destacados de *Astrochela*, *El Templo del Pisco* y marco del día activo en horarios.
- **Oro Art Déco** (`#d4af37` / `#e8cb6d`): botones primarios (`#d4af37` con tinta `#070708`), filetes geométricos `1px`, badges de firma, precios y foco accesible.
- **Fucsia La Terapia®** (`#c91862` fondo + `#ffffff` tinta; `#f472b6` sobre negro): excepción exclusiva para *La Terapia®* en Home, Cartelera y su página dedicada.
- **Esmeralda Vivo** (`#34d399`): indicador de local abierto (`#8f877b` en cerrado, cero naranja).

## Layout & Rules
- **No eyebrow pills above headings:** Jerarquía editorial pura con `Bodoni Moda` para display y `Figtree` tabular para operación.
- **Art Déco Framing:** Marcos dorados completos `1px` y fondos esmeralda para el día activo y la promo del día (sin barras laterales en cajas redondeadas ni halos difuminados de color).
- **Sticky Mobile Bar (3 Acciones):** `Cómo llegar` · `WhatsApp` (centro prominente) · `Carta`, respetando `safe-area-inset-bottom` y `scroll-padding-bottom`.
- **Zero-Orange Doctrine:** Ningún elemento CSS, HTML o JS utiliza naranjo ni bermellón (`#ff5733` / `vermilion`).

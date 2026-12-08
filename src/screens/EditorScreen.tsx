import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Image,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  exportCanvasPng,
  exportCanvasPdf,
  shareCanvasPng,
  showExportError,
} from '../features/projects/utils/exportProject';
import * as ImagePicker from 'expo-image-picker';
import { persistImage } from '../features/editor/utils/persistImage';
import { sampleCanvasColor } from '../features/editor/utils/sampleCanvasColor';
import Svg, {
  Polygon,
  Path,
  Line,
  Rect,
  Circle,
  ClipPath,
  Image as SvgImage,
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
  Text as SvgText,
  TSpan,
} from 'react-native-svg';

import { useTheme } from '../theme/ThemeProvider';
import type { ThemeColors } from '../theme/themes';
import {
  createDefaultDesign,
  type CanvasElement,
  type ShapeType,
  type Project,
  type ProjectDesign,
  type ShapeFill,
  type ShapeElement,
  type TextStyleRange,
} from '../types/project';
import { PhotoPositionControls } from '../features/editor/components/PhotoPositionControls';
import { ColorPicker } from '../features/editor/components/ColorPicker';
import { ShadowControls } from '../features/editor/components/effects/ShadowControls';
import { DepthControls } from '../features/editor/components/effects/DepthControls';
import { ShadowShape } from '../features/editor/components/effects/ShadowShape';
import { DepthShape } from '../features/editor/components/effects/DepthShape';
import { getExtrusionViewport } from '../features/editor/utils/extrusionViewport';
import { GlowControls } from '../features/editor/components/effects/GlowControls';
import { GlowShape } from '../features/editor/components/effects/GlowShape';
import { ReflectionControls } from '../features/editor/components/effects/ReflectionControls';
import { ReflectionImage } from '../features/editor/components/effects/ReflectionImage';
import { ImageArtwork } from '../features/editor/components/ImageArtwork';
import { ReflectionText } from '../features/editor/components/effects/ReflectionText';
import { TextArtwork } from '../features/editor/components/TextArtwork';
import { TextTypographyControls } from '../features/editor/components/TextTypographyControls';
import { ReflectionShape } from '../features/editor/components/effects/ReflectionShape';
import { ShapeArtwork } from '../features/editor/components/ShapeArtwork';
import { RotationPresets } from '../features/editor/components/RotationPresets';


type NumericFieldProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  onCommit: (value: number) => void;
};

const NumericField = ({
  label,
  value,
  min,
  max,
  onCommit,
}: NumericFieldProps) => {
  const { theme } = useTheme();
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  return (
    <View style={{ width: '48%', marginBottom: 12 }}>
      <Text style={{
        color: theme.muted,
        fontSize: 10,
        fontWeight: '700',
        marginBottom: 6,
      }}>
        {label}
      </Text>
      <TextInput
        value={draft}
        onChangeText={setDraft}
        onEndEditing={() => {
          const parsed = Number(draft);
          const next = Number.isFinite(parsed)
            ? Math.max(min, Math.min(max, parsed))
            : value;
          setDraft(String(next));
          onCommit(next);
        }}
        keyboardType="numbers-and-punctuation"
        selectTextOnFocus
        style={{
          backgroundColor: theme.panel2,
          color: theme.white,
          borderWidth: 1,
          borderColor: theme.border,
          borderRadius: 9,
          paddingHorizontal: 10,
          paddingVertical: 9,
          fontSize: 14,
        }}
      />
    </View>
  );
};



type Props = {
  project: Project;
  onBack: () => void;
  onChange: (design: ProjectDesign) => void;
  initialAction: 'export-png' | 'export-pdf' | 'share' | null;
  onActionHandled: () => void;
};

const colors = [
  '#FFFFFF',
  '#090A0C',
  '#C8F36B',
  '#FF6B6B',
  '#64B5F6',
  '#FFD166',
  '#C792EA',
];

const backgrounds = [
  '#FFFFFF',
  '#090A0C',
  '#F1E9DA',
  '#DCE8DF',
  '#E3E8F5',
  '#F4DADA',
];



export default function EditorScreen({
  project,
  onBack,
  onChange,
  initialAction,
  onActionHandled,
}: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const design = project.design || createDefaultDesign(project.type);

  const [canvasWidth, setCanvasWidth] = useState(0);
  const [workspaceSize, setWorkspaceSize] = useState({ width: 0, height: 0 });
  const canvasScale = canvasWidth / design.width;

  const designRef = useRef(design);
  const canvasRef = useRef<React.ElementRef<typeof View>>(null);
  const [eyedropperActive, setEyedropperActive] = useState(false);
  const eyedropperCallbackRef = useRef<((color: string) => void) | null>(null);

  const requestEyedropper = (onPick: (color: string) => void) => {
    eyedropperCallbackRef.current = onPick;
    setEyedropperActive(true);
  };

  const cancelEyedropper = () => {
    eyedropperCallbackRef.current = null;
    setEyedropperActive(false);
  };

  designRef.current = design;

  useEffect(() => {
    if (!initialAction || canvasWidth <= 0 || !canvasRef.current) return;

    const runExport = async () => {
      try {
        if (initialAction === 'export-png') {
          await exportCanvasPng(canvasRef.current, design.width, design.height);
          Alert.alert('Saved', 'Your PNG was saved to the device gallery.');
        } else if (initialAction === 'export-pdf') {
          await exportCanvasPdf(canvasRef.current, design.width, design.height);
        } else if (initialAction === 'share') {
          await shareCanvasPng(canvasRef.current, design.width, design.height);
        }
      } catch (error) {
        showExportError(error);
      } finally {
        onActionHandled();
      }
    };

    void runExport();
  }, [initialAction, canvasWidth, project.id, design.width, design.height]);

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const canvasWidthRef = useRef(canvasWidth);
  canvasWidthRef.current = canvasWidth;

  const [selectedId, setSelectedId] = useState<string | null>(
    design.elements[0]?.id || null
  );

  const [textSelection, setTextSelection] = useState({ start: 0, end: 0 });
  const [activeTool, setActiveTool] = useState<'add' | 'edit' | 'arrange' | 'canvas'>('add');

  const verticalGuideX = useRef(new Animated.Value(0)).current;
  const verticalGuideOpacity = useRef(new Animated.Value(0)).current;
  const horizontalGuideY = useRef(new Animated.Value(0)).current;
  const horizontalGuideOpacity = useRef(new Animated.Value(0)).current;

  const elementSizes = useRef(
    new Map<string, { width: number; height: number }>()
  ).current;

  const snapOffsets = useRef(
    new Map<string, { x: number; y: number }>()
  ).current;

  const dragOrigins = useRef(
    new Map<string, { x: number; y: number }>()
  ).current;

  const dragValues = useRef(new Map<string, Animated.ValueXY>()).current;
  const pinchValues = useRef(new Map<string, Animated.Value>()).current;
  const rotationValues = useRef(new Map<string, Animated.Value>()).current;

  const pinchStates = useRef(
    new Map<string, {
      distance: number;
      angle: number;
      fontSize: number;
      width: number;
      height: number;
      rotation: number;
      scale: number;
      rotationDelta: number;
    }>()
  ).current;

  const selectedElement = design.elements.find(
    (element) => element.id === selectedId
  );

  const updateDesign = (updates: Partial<ProjectDesign>) => {
    onChange({ ...design, ...updates });
  };

  const updateElement = (updates: Partial<CanvasElement>) => {
    if (!selectedId) return;

    updateDesign({
      elements: design.elements.map((element) =>
        element.id === selectedId
          ? ({ ...element, ...updates } as CanvasElement)
          : element
      ),
    });
  };

  const applyTextRangePatch = (patch: Partial<TextStyleRange>) => {
    if (
      !selectedElement ||
      selectedElement.type !== 'text' ||
      textSelection.end <= textSelection.start
    ) return;

    const start = Math.max(0, Math.min(textSelection.start, selectedElement.content.length));
    const end = Math.max(start, Math.min(textSelection.end, selectedElement.content.length));
    if (end <= start) return;

    const existing = selectedElement.textRanges ?? [];
    const boundaries = new Set<number>([start, end]);

    existing.forEach((range) => {
      boundaries.add(Math.max(0, Math.min(range.start, selectedElement.content.length)));
      boundaries.add(Math.max(0, Math.min(range.end, selectedElement.content.length)));
    });

    const points = Array.from(boundaries).sort((a, b) => a - b);
    const nextRanges: TextStyleRange[] = [];

    for (let index = 0; index < points.length - 1; index += 1) {
      const segmentStart = points[index];
      const segmentEnd = points[index + 1];
      if (segmentEnd <= segmentStart) continue;

      const previous = existing.find(
        (range) => range.start <= segmentStart && range.end >= segmentEnd
      );

      const isSelected = segmentStart < end && segmentEnd > start;
      const { start: _oldStart, end: _oldEnd, ...previousStyle } = previous ?? {};

      const style = isSelected
        ? { ...previousStyle, ...patch }
        : previousStyle;

      if (Object.keys(style).length === 0) continue;

      const last = nextRanges[nextRanges.length - 1];
      const { start: _lastStart, end: _lastEnd, ...lastStyle } = last ?? {};

      if (
        last &&
        last.end === segmentStart &&
        JSON.stringify(lastStyle) === JSON.stringify(style)
      ) {
        last.end = segmentEnd;
      } else {
        nextRanges.push({ start: segmentStart, end: segmentEnd, ...style });
      }
    }

    updateElement({ textRanges: nextRanges });
  };

  const selectedTextRange =
    selectedElement?.type === 'text' && textSelection.end > textSelection.start
      ? selectedElement.textRanges?.find(
          (range) =>
            range.start <= textSelection.start &&
            range.end >= textSelection.end
        )
      : undefined;

  const selectedTextValue =
    selectedElement?.type === 'text'
      ? { ...selectedElement, ...selectedTextRange }
      : null;

  const addText = () => {
    const element: CanvasElement = {
      id: `${Date.now()}`,
      type: 'text',
      content: 'Your text here',
      x: 8,
      y: 12,
      width: 280,
      height: 100,
      fontSize: 48,
      color: '#090A0C',
      align: 'center',
    };

    updateDesign({
      elements: [...design.elements, element],
    });

    setSelectedId(element.id);
  };

  const chooseBackgroundImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 1,
    });

    if (result.canceled || !result.assets?.[0]) return;

    const permanentUri = await persistImage(result.assets[0]);
    if (!permanentUri) return;

    updateDesign({
      backgroundImageUri: permanentUri,
      backgroundImageFit: design.backgroundImageFit ?? 'cover',
      backgroundImageScale: 1,
      backgroundImageOffsetX: 0,
      backgroundImageOffsetY: 0,
    });
  };

  const addImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 1,
    });

    if (result.canceled || !result.assets?.[0]) return;

    const asset = result.assets[0];
    const permanentUri = await persistImage(asset);
    if (!permanentUri) return;

    const sourceWidth = Math.max(1, asset.width || 400);
    const sourceHeight = Math.max(1, asset.height || 300);

    const scale = Math.min(
      1,
      (design.width * 0.75) / sourceWidth,
      (design.height * 0.75) / sourceHeight
    );

    const element: CanvasElement = {
      id: `${Date.now()}-image`,
      type: 'image',
      uri: permanentUri,
      x: 12,
      y: 12,
      width: Math.round(sourceWidth * scale),
      height: Math.round(sourceHeight * scale),
      color: '#FFFFFF',
      opacity: 100,
      borderWidth: 0,
      fit: 'contain',
    };

    updateDesign({
      elements: [...design.elements, element],
    });

    setSelectedId(element.id);
  };

  const addShape = (type: ShapeType) => {
    const element: CanvasElement = {
      id: `${Date.now()}-${type}`,
      type,
      x: 15,
      y: 15,
      width: 280,
      height: 200,
      color: '#C8F36B',
      opacity: 100,
      borderColor: '#FFFFFF',
      borderWidth: 0,
      vertices:
        type === 'triangle'
          ? [{ x: 140, y: 8 }, { x: 272, y: 192 }, { x: 8, y: 192 }]
          : type === 'pentagon'
            ? [{ x: 140, y: 5 }, { x: 270, y: 100 }, { x: 220, y: 195 }, { x: 60, y: 195 }, { x: 10, y: 100 }]
            : type === 'hexagon'
              ? [{ x: 65, y: 5 }, { x: 215, y: 5 }, { x: 275, y: 100 }, { x: 215, y: 195 }, { x: 65, y: 195 }, { x: 5, y: 100 }]
              : undefined,
    };

    updateDesign({
      elements: [...design.elements, element],
    });

    setSelectedId(element.id);
  };

  const deleteSelected = () => {
    if (!selectedId) return;

    updateDesign({
      elements: design.elements.filter(
        (element) => element.id !== selectedId
      ),
    });

    setSelectedId(null);
  };

  const deleteLayer = (id: string) => {
    updateDesign({
      elements: design.elements.filter((element) => element.id !== id),
    });

    if (selectedId === id) setSelectedId(null);
  };

  const duplicateLayer = (element: CanvasElement) => {
    const copy: CanvasElement = {
      ...element,
      id: `${Date.now()}-${design.elements.length}`,
      x: Math.min(90, element.x + 3),
      y: Math.min(90, element.y + 3),
    };

    updateDesign({
      elements: [...design.elements, copy],
    });

    setSelectedId(copy.id);
  };

  const moveLayer = (id: string, direction: 'up' | 'down') => {
    const elements = [...design.elements];
    const index = elements.findIndex((element) => element.id === id);

    if (index === -1) return;

    // The visible layer list is reversed, so up means a higher array index.
    const target = direction === 'up' ? index + 1 : index - 1;

    if (target < 0 || target >= elements.length) return;

    [elements[index], elements[target]] = [
      elements[target],
      elements[index],
    ];

    updateDesign({ elements });
  };

  const positionLayer = (
    id: string,
    position: 'front' | 'back' | 'forward' | 'backward',
  ) => {
    const elements = [...design.elements];
    const index = elements.findIndex((element) => element.id === id);
    if (index < 0) return;

    const [layer] = elements.splice(index, 1);

    if (position === 'front') {
      elements.push(layer);
    } else if (position === 'back') {
      elements.unshift(layer);
    } else if (position === 'forward') {
      elements.splice(Math.min(elements.length, index + 1), 0, layer);
    } else {
      elements.splice(Math.max(0, index - 1), 0, layer);
    }

    updateDesign({ elements });
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Pressable style={styles.backButton} hitSlop={8} onPress={onBack}>
          <Ionicons name="arrow-back" size={21} color={theme.white} />
        </Pressable>

        <View style={styles.titleArea}>
          <Text style={styles.projectTitle} numberOfLines={1}>
            {project.name}
          </Text>
          <Text style={styles.saveLabel}>SAVED ON DEVICE</Text>
        </View>

        <Pressable
          style={styles.savedIcon}
          hitSlop={14}
          onPress={() => {
            Alert.alert('Export design', 'Choose an export action', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Save PNG',
                onPress: () => {
                  exportCanvasPng(canvasRef.current, design.width, design.height)
                    .then(() => Alert.alert('Saved', 'Your PNG was saved to the device gallery.'))
                    .catch(showExportError);
                },
              },
              {
                text: 'More',
                onPress: () => {
                  Alert.alert('More export options', 'Choose an action', [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Export PDF',
                      onPress: () => {
                        exportCanvasPdf(canvasRef.current, design.width, design.height)
                          .catch(showExportError);
                      },
                    },
                    {
                      text: 'Share PNG',
                      onPress: () => {
                        shareCanvasPng(canvasRef.current, design.width, design.height)
                          .catch(showExportError);
                      },
                    },
                  ]);
                },
              },
            ]);
          }}
        >
          <Ionicons name="share-social-outline" size={18} color={theme.lime} />
        </Pressable>
      </View>

      <View
        style={styles.workspace}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          setWorkspaceSize((current) =>
            current.width === width && current.height === height
              ? current
              : { width, height }
          );
        }}
      >
        <View style={styles.canvasHeading}>
          <Text style={styles.eyebrow}>CANVAS</Text>
          <Text style={styles.dimensions}>
            {design.width} × {design.height}
          </Text>
        </View>

        <View
          style={[
            styles.canvasOuter,
            workspaceSize.height > 0
              ? {
                  width: Math.min(
                    Math.max(1, workspaceSize.width - 24),
                    Math.max(
                      1,
                      (workspaceSize.height - 130) *
                        (design.width / design.height) + 22
                    )
                  ),
                  alignSelf: 'center',
                }
              : null,
          ]}
        >
          <View
            ref={canvasRef}
            collapsable={false}
            style={[
              styles.canvas,
              {
                aspectRatio: design.width / design.height,
                backgroundColor: design.background,
              },
            ]}
            onLayout={(event) =>
              setCanvasWidth(event.nativeEvent.layout.width)
            }
          >
            {design.backgroundImageUri ? (
              <Image
                source={{ uri: design.backgroundImageUri }}
                resizeMode={design.backgroundImageFit ?? 'cover'}
                style={[
                  StyleSheet.absoluteFill,
                  {
                    transform: [
                      { scale: design.backgroundImageScale ?? 1 },
                      { translateX: design.backgroundImageOffsetX ?? 0 },
                      { translateY: design.backgroundImageOffsetY ?? 0 },
                    ],
                  },
                ]}
              />
            ) : null}

            {design.backgroundOverlay ? (
              <Svg
                pointerEvents="none"
                width="100%"
                height="100%"
                viewBox={`0 0 ${design.width} ${design.height}`}
                style={StyleSheet.absoluteFill}
              >
                <Defs>
                  {design.backgroundOverlay.type === 'linear' ? (
                    <LinearGradient
                      id="popline-background-overlay"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      {(design.backgroundOverlay.colors.length
                        ? design.backgroundOverlay.colors
                        : ['#000000', '#FFFFFF']
                      ).map((color, index, colors) => (
                        <Stop
                          key={`${color}-${index}`}
                          offset={`${index / Math.max(1, colors.length - 1) * 100}%`}
                          stopColor={color}
                        />
                      ))}
                    </LinearGradient>
                  ) : null}

                  {design.backgroundOverlay.type === 'radial' ? (
                    <RadialGradient
                      id="popline-background-overlay"
                      cx="50%"
                      cy="50%"
                      r="70%"
                    >
                      {(design.backgroundOverlay.colors.length
                        ? design.backgroundOverlay.colors
                        : ['#000000', '#FFFFFF']
                      ).map((color, index, colors) => (
                        <Stop
                          key={`${color}-${index}`}
                          offset={`${index / Math.max(1, colors.length - 1) * 100}%`}
                          stopColor={color}
                        />
                      ))}
                    </RadialGradient>
                  ) : null}
                </Defs>

                <Rect
                  x="0"
                  y="0"
                  width={design.width}
                  height={design.height}
                  fill={
                    design.backgroundOverlay.type === 'solid'
                      ? design.backgroundOverlay.colors[0] ?? '#000000'
                      : 'url(#popline-background-overlay)'
                  }
                  fillOpacity={design.backgroundOverlayOpacity ?? 0.5}
                />
              </Svg>
            ) : null}

            {design.elements.map((element) => {

              let dragValue = dragValues.get(element.id);

              if (!dragValue) {
                dragValue = new Animated.ValueXY({ x: 0, y: 0 });
                dragValues.set(element.id, dragValue);
              }

              let pinchValue = pinchValues.get(element.id);

              if (!pinchValue) {
                pinchValue = new Animated.Value(1);
                pinchValues.set(element.id, pinchValue);
              }

              let rotationValue = rotationValues.get(element.id);

              if (!rotationValue) {
                rotationValue = new Animated.Value(0);
                rotationValues.set(element.id, rotationValue);
              }

              const rotationInterpolation = rotationValue.interpolate({
                inputRange: [-360, 360],
                outputRange: ['-360deg', '360deg'],
              });

              const editableVertices =
                element.type === 'triangle'
                  ? element.vertices ?? [
                      { x: 140, y: 8 },
                      { x: 272, y: 192 },
                      { x: 8, y: 192 },
                    ]
                  : element.type === 'pentagon'
                    ? element.vertices ?? [
                        { x: 140, y: 5 },
                        { x: 270, y: 100 },
                        { x: 220, y: 195 },
                        { x: 60, y: 195 },
                        { x: 10, y: 100 },
                      ]
                    : element.type === 'hexagon'
                      ? element.vertices ?? [
                          { x: 65, y: 5 },
                          { x: 215, y: 5 },
                          { x: 275, y: 100 },
                          { x: 215, y: 195 },
                          { x: 65, y: 195 },
                          { x: 5, y: 100 },
                        ]
                      : [];

              const layerResponder = PanResponder.create({
                onStartShouldSetPanResponder: () => false,
                onMoveShouldSetPanResponder: () => true,

                onPanResponderGrant: () => {
                  setSelectedId(element.id);

                  const origin = designRef.current.elements.find(
                    (item) => item.id === element.id
                  );

                  if (origin) {
                    dragOrigins.set(element.id, {
                      x: origin.x,
                      y: origin.y,
                    });
                  }

                  dragValue!.setValue({ x: 0, y: 0 });
                  pinchValue!.setValue(1);
                  rotationValue!.setValue(0);
                  pinchStates.delete(element.id);
                  snapOffsets.delete(element.id);
                  verticalGuideOpacity.setValue(0);
                  horizontalGuideOpacity.setValue(0);
                },

                onPanResponderMove: (event, gesture) => {
                  const touches = event.nativeEvent.touches;

                  if (touches.length >= 2) {
                    const first = touches[0];
                    const second = touches[1];

                    const deltaX = second.pageX - first.pageX;
                    const deltaY = second.pageY - first.pageY;

                    const distance = Math.hypot(deltaX, deltaY);
                    const angle =
                      Math.atan2(deltaY, deltaX) * (180 / Math.PI);

                    if (distance > 0) {
                      let pinch = pinchStates.get(element.id);

                      if (!pinch) {
                        const currentElement =
                          designRef.current.elements.find(
                            (item) => item.id === element.id
                          );

                        if (!currentElement) return;

                        pinch = {
                          distance,
                          angle,
                          fontSize:
                            currentElement.type === 'text'
                              ? currentElement.fontSize
                              : 48,
                          width:
                            currentElement.type === 'text'
                              ? currentElement.width ?? 280
                              : currentElement.width,
                          height:
                            currentElement.type === 'text'
                              ? currentElement.height ?? 100
                              : currentElement.height,
                          rotation: currentElement.rotation ?? 0,
                          scale: 1,
                          rotationDelta: 0,
                        };

                        pinchStates.set(element.id, pinch);
                      }

                      pinch.scale = distance / pinch.distance;

                      let rotationDelta = angle - pinch.angle;

                      if (rotationDelta > 180) rotationDelta -= 360;
                      if (rotationDelta < -180) rotationDelta += 360;

                      pinch.rotationDelta = rotationDelta;

                      pinchValue!.setValue(pinch.scale);
                      rotationValue!.setValue(rotationDelta);
                    }

                    return;
                  }

                  // Don't turn the remaining finger into a drag after pinching.
                  if (pinchStates.has(element.id)) return;

                  const width = canvasWidthRef.current;
                  const current = designRef.current;
                  const height = width * current.height / current.width;
                  const size = elementSizes.get(element.id);

                  if (width <= 0 || height <= 0 || !size) {
                    dragValue!.setValue({
                      x: gesture.dx,
                      y: gesture.dy,
                    });
                    return;
                  }

                  const left = element.x / 100 * width + gesture.dx;
                  const top = element.y / 100 * height + gesture.dy;

                  const ownX = [
                    left,
                    left + size.width / 2,
                    left + size.width,
                  ];

                  const ownY = [
                    top,
                    top + size.height / 2,
                    top + size.height,
                  ];

                  const targetX = [0, width / 2, width];
                  const targetY = [0, height / 2, height];

                  current.elements.forEach((other) => {
                    if (other.id === element.id) return;

                    const otherSize = elementSizes.get(other.id);
                    if (!otherSize) return;

                    const otherLeft = other.x / 100 * width;
                    const otherTop = other.y / 100 * height;

                    targetX.push(
                      otherLeft,
                      otherLeft + otherSize.width / 2,
                      otherLeft + otherSize.width
                    );

                    targetY.push(
                      otherTop,
                      otherTop + otherSize.height / 2,
                      otherTop + otherSize.height
                    );
                  });

                  let bestX = {
                    distance: 4,
                    correction: 0,
                    guide: null as number | null,
                  };

                  let bestY = {
                    distance: 4,
                    correction: 0,
                    guide: null as number | null,
                  };

                  ownX.forEach((position) => {
                    targetX.forEach((target) => {
                      const correction = target - position;
                      const distance = Math.abs(correction);

                      if (distance <= bestX.distance) {
                        bestX = {
                          distance,
                          correction,
                          guide: target,
                        };
                      }
                    });
                  });

                  ownY.forEach((position) => {
                    targetY.forEach((target) => {
                      const correction = target - position;
                      const distance = Math.abs(correction);

                      if (distance <= bestY.distance) {
                        bestY = {
                          distance,
                          correction,
                          guide: target,
                        };
                      }
                    });
                  });

                  // Update guides without triggering a React rerender.
                  if (bestX.guide !== null) {
                    verticalGuideX.setValue(bestX.guide);
                    verticalGuideOpacity.setValue(1);
                  } else {
                    verticalGuideOpacity.setValue(0);
                  }

                  if (bestY.guide !== null) {
                    horizontalGuideY.setValue(bestY.guide);
                    horizontalGuideOpacity.setValue(1);
                  } else {
                    horizontalGuideOpacity.setValue(0);
                  }

                  // Alignment guides are visual only. Never pull the layer.
                  snapOffsets.set(element.id, { x: 0, y: 0 });

                  dragValue!.setValue({
                    x: gesture.dx,
                    y: gesture.dy,
                  });

                },

                onPanResponderRelease: (_, gesture) => {
                  const current = designRef.current;
                  const pinch = pinchStates.get(element.id);

                  if (pinch) {
                    const rotation =
                      ((pinch.rotation + pinch.rotationDelta + 180) % 360 + 360) % 360 - 180;

                    onChangeRef.current({
                      ...current,
                      elements: current.elements.map((item) => {
                        if (item.id !== element.id) return item;

                        if (item.type === 'text') {
                          return {
                            ...item,
                            fontSize: Math.max(
                              12,
                              Math.min(240, Math.round(pinch.fontSize * pinch.scale))
                            ),
                            width: Math.max(20, Math.min(2000, Math.round(pinch.width * pinch.scale))),
                            height: Math.max(20, Math.min(2000, Math.round(pinch.height * pinch.scale))),
                            rotation,
                          };
                        }

                        return {
                          ...item,
                          width: Math.max(40, Math.min(900, Math.round(pinch.width * pinch.scale))),
                          height: Math.max(40, Math.min(1200, Math.round(pinch.height * pinch.scale))),
                          rotation,
                        };
                      }),
                    });

                    pinchStates.delete(element.id);
                    pinchValue!.setValue(1);
                    rotationValue!.setValue(0);
                  } else {
                    const width = canvasWidthRef.current;

                    if (
                      width > 0 &&
                      (Math.abs(gesture.dx) > 1 ||
                        Math.abs(gesture.dy) > 1)
                    ) {
                      const height =
                        width * current.height / current.width;

                      const snap = snapOffsets.get(element.id) || {
                        x: 0,
                        y: 0,
                      };

                      const origin = dragOrigins.get(element.id) || {
                        x: element.x,
                        y: element.y,
                      };

                      const x = Math.max(
                        0,
                        Math.min(
                          100,
                          origin.x + (gesture.dx + snap.x) / width * 100
                        )
                      );

                      const y = Math.max(
                        0,
                        Math.min(
                          100,
                          origin.y + (gesture.dy + snap.y) / height * 100
                        )
                      );

                      onChangeRef.current({
                        ...current,
                        elements: current.elements.map((item) =>
                          item.id === element.id
                            ? { ...item, x, y }
                            : item
                        ),
                      });
                    }
                  }

                  dragValue!.setValue({ x: 0, y: 0 });
                  pinchValue!.setValue(1);
                  rotationValue!.setValue(0);
                  snapOffsets.delete(element.id);
                  dragOrigins.delete(element.id);
                  verticalGuideOpacity.setValue(0);
                  horizontalGuideOpacity.setValue(0);
                },

                onPanResponderTerminate: () => {
                  pinchStates.delete(element.id);
                  dragValue!.setValue({ x: 0, y: 0 });
                  pinchValue!.setValue(1);
                  rotationValue!.setValue(0);
                  snapOffsets.delete(element.id);
                  dragOrigins.delete(element.id);
                  verticalGuideOpacity.setValue(0);
                  horizontalGuideOpacity.setValue(0);
                },
              });

              return (
                <Animated.View
                  key={element.id}
                  {...layerResponder.panHandlers}
                  onTouchStart={() => {
                    if (selectedId !== element.id) {
                      setSelectedId(element.id);
                    }
                  }}
                  onLayout={(event) => {
                    const { width, height } = event.nativeEvent.layout;
                    elementSizes.set(element.id, { width, height });
                  }}
                  style={[
                    styles.canvasElement,
                    element.type === 'text'
                      ? {
                          width: (element.width ?? 280) * canvasScale,
                          height: (element.height ?? 100) * canvasScale,
                          opacity: (element.opacity ?? 100) / 100,
                          borderWidth: selectedId === element.id ? 1 : 0,
                          borderColor:
                            selectedId === element.id
                              ? '#C8F36B'
                              : 'transparent',
                        }
                      : {
                          width: element.width * canvasScale,
                          height: element.height * canvasScale,
                          padding: 0,
                          backgroundColor:
                            element.type === 'rectangle' &&
                            element.fill?.type !== 'linear' &&
                            element.fill?.type !== 'radial'
                              ? element.color
                              : 'transparent',
                          opacity: (element.opacity ?? 100) / 100,
                          borderRadius:
                            element.type === 'circle'
                              ? 9999
                              : element.type === 'rectangle' || element.type === 'image'
                                ? (element.cornerRadius ?? 4) * canvasScale
                                : 0,
                          borderWidth:
                            element.type === 'rectangle'
                              ? element.borderWidth ?? 0
                              : 0,
                          borderColor:
                            element.type === 'rectangle'
                              ? element.borderColor ?? 'transparent'
                              : 'transparent',
                          borderStyle: element.borderStyle ?? 'solid',
                        },
                    {
                      left: `${element.x}%`,
                      top: `${element.y}%`,
                      transform: [
                        ...dragValue.getTranslateTransform(),
                        { scale: pinchValue },
                        { rotate: `${element.rotation ?? 0}deg` },
                        { rotate: rotationInterpolation },
                      ],
                    },
                  ]}
                >
                  {element.type === 'image' && (
                    <>
                      <ReflectionImage
                        uri={element.uri}
                        fit={element.fit}
                        width={element.width}
                        height={element.height}
                        canvasScale={canvasScale}
                        reflection={element.effects?.reflection}
                        effects={element.effects}
                        borderWidth={element.borderWidth}
                        borderColor={element.borderColor}
                        borderStyle={element.borderStyle}
                        backgroundColor={design.background}
                        fadeAllowed={!design.backgroundImageUri && !design.backgroundOverlay}
                      />
                      <ImageArtwork
                        uri={element.uri}
                        fit={element.fit}
                        canvasScale={canvasScale}
                        effects={element.effects}
                        borderWidth={element.borderWidth}
                        borderColor={element.borderColor}
                        borderStyle={element.borderStyle}
                        cornerRadius={element.cornerRadius ?? 4}
                      />
                    </>
                  )}

                  {element.type === 'text' && (
                    <>
                      <ReflectionText
                        element={element}
                        canvasScale={canvasScale}
                        reflection={element.effects?.reflection}
                      />
                      <Svg
                        width="100%"
                        height="100%"
                        viewBox={`0 0 ${element.width ?? 280} ${element.height ?? 100}`}
                        preserveAspectRatio="none"
                        style={{ overflow: 'visible' }}
                      >
                        <TextArtwork element={element} />
                      </Svg>
                    </>
                  )}

                  {element.type !== 'text' &&
                    selectedId === element.id &&
                     (
                    <>
                      {[
                        { top: -4, left: -4 },
                        { top: -4, right: -4 },
                        { bottom: -4, left: -4 },
                        { bottom: -4, right: -4 },
                      ].map((position, index) => (
                        <View
                          key={`selection-handle-${index}`}
                          pointerEvents="none"
                          style={{
                            position: 'absolute',
                            width: 9,
                            height: 9,
                            backgroundColor: '#C8F36B',
                            borderWidth: 1,
                            borderColor: '#171A20',
                            borderRadius: 2,
                            zIndex: 20,
                            ...position,
                          }}
                        />
                      ))}
                    </>
                  )}

                  {element.type !== 'text' &&
                    element.type !== 'image' && (
                      <ReflectionShape
                        element={element as ShapeElement}
                        canvasScale={canvasScale}
                        reflection={element.effects?.reflection}
                      />
                    )}

                  {element.type !== 'text' &&
                    element.type !== 'image' &&
                    ((element.type !== 'rectangle' &&
                      element.type !== 'circle') ||
                      element.fill?.type === 'linear' ||
                      element.fill?.type === 'radial' ||
                      element.fill?.type === 'image' ||
                      element.effects?.shadow?.enabled ||
                      element.effects?.depth?.enabled ||
                      element.effects?.glow?.enabled) && (
                      <ShapeArtwork element={element as ShapeElement} />
                    )}

                  {selectedId === element.id &&
                    
                    editableVertices.map((point, index) => {
                      let origin = { ...point };

                      const vertexResponder = PanResponder.create({
                        onStartShouldSetPanResponder: () => true,
                        onMoveShouldSetPanResponder: () => true,

                        onPanResponderGrant: () => {
                          setSelectedId(element.id);

                          const currentElement =
                            designRef.current.elements.find(
                              (item) => item.id === element.id
                            );

                          if (
                            currentElement &&
                            currentElement.type !== 'text' &&
                            currentElement.type !== 'image'
                          ) {
                            origin = {
                              ...(currentElement.vertices?.[index] ?? point),
                            };
                          }
                        },

                        onPanResponderMove: (_, gesture) => {
                          const scaleX =
                            ((element.width ?? 280) * canvasScale) / 280;
                          const scaleY =
                            ((element.height ?? 200) * canvasScale) / 200;

                          if (scaleX <= 0 || scaleY <= 0) return;

                          const x = Math.max(
                            0,
                            Math.min(280, origin.x + gesture.dx / scaleX)
                          );
                          const y = Math.max(
                            0,
                            Math.min(200, origin.y + gesture.dy / scaleY)
                          );

                          const current = designRef.current;

                          const vertices = editableVertices.map(
                            (vertex, vertexIndex) =>
                              vertexIndex === index
                                ? { x, y }
                                : vertex
                          );

                          onChangeRef.current({
                            ...current,
                            elements: current.elements.map((item) =>
                              item.id === element.id &&
                              item.type !== 'text'
                                ? { ...item, vertices }
                                : item
                            ),
                          });
                        },
                      });

                      return (
                        <View
                          key={`vertex-handle-${index}`}
                          {...vertexResponder.panHandlers}
                          style={{
                            position: 'absolute',
                            left:
                              (point.x / 280) *
                                (element.width ?? 280) *
                                canvasScale -
                              10,
                            top:
                              (point.y / 200) *
                                (element.height ?? 200) *
                                canvasScale -
                              10,
                            width: 20,
                            height: 20,
                            borderRadius: 10,
                            backgroundColor: theme.lime,
                            borderWidth: 2,
                            borderColor: '#171A20',
                            zIndex: 30,
                            elevation: 8,
                          }}
                        />
                      );
                    })}
                </Animated.View>
              );
            })}

            <Animated.View
              pointerEvents="none"
              style={[
                styles.alignmentGuideVertical,
                {
                  left: verticalGuideX,
                  opacity: verticalGuideOpacity,
                },
              ]}
            />

            <Animated.View
              pointerEvents="none"
              style={[
                styles.alignmentGuideHorizontal,
                {
                  top: horizontalGuideY,
                  opacity: horizontalGuideOpacity,
                },
              ]}
            />

            {design.elements.length === 0 && (
              <View style={styles.emptyCanvas}>
                <Ionicons
                  name="add-circle-outline"
                  size={32}
                  color="#858B95"
                />
                <Text style={styles.emptyCanvasText}>
                  Your canvas starts here
                </Text>
              </View>
            )}

            {eyedropperActive && (
              <View
                pointerEvents="box-none"
                style={StyleSheet.absoluteFill}
              >
                <Pressable
                  style={StyleSheet.absoluteFill}
                  onPress={async (event) => {
                    try {
                      const canvasHeight =
                        canvasWidth * (design.height / design.width);

                      if (canvasWidth <= 0 || canvasHeight <= 0) {
                        throw new Error('Canvas dimensions are unavailable.');
                      }

                      const picked = await sampleCanvasColor({
                        canvas: canvasRef.current,
                        width: design.width,
                        height: design.height,
                        x:
                          (event.nativeEvent.locationX / canvasWidth) *
                          design.width,
                        y:
                          (event.nativeEvent.locationY / canvasHeight) *
                          design.height,
                      });

                      eyedropperCallbackRef.current?.(picked);
                    } catch (error) {
                      Alert.alert(
                        'Eyedropper',
                        'Could not sample this colour. Please try again.'
                      );
                    } finally {
                      cancelEyedropper();
                    }
                  }}
                />
                <Pressable
                  onPress={cancelEyedropper}
                  style={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 8,
                    backgroundColor: theme.panel,
                    borderWidth: 1,
                    borderColor: theme.lime,
                  }}
                >
                  <Text style={{ color: theme.lime, fontSize: 11, fontWeight: '700' }}>
                    CANCEL
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>

      {activeTool === "add" && (
      <ScrollView horizontal contentContainerStyle={styles.addToolsRow}>
          <Pressable style={styles.addTextButton} onPress={addText}>
            <Ionicons name="text" size={21} color={theme.lime} />
            <Text style={styles.addTextLabel}>Text</Text>
          </Pressable>

          <Pressable style={styles.addTextButton} onPress={addImage}>
            <Ionicons name="image-outline" size={21} color={theme.lime} />
            <Text style={styles.addTextLabel}>Image</Text>
          </Pressable>

          {([
            ['rectangle', 'Rectangle', 'square-outline'],
            ['circle', 'Circle', 'ellipse-outline'],
            ['triangle', 'Triangle', 'triangle-outline'],
            ['star', 'Star', 'star-outline'],
            ['pentagon', 'Pentagon', null],
            ['hexagon', 'Hexagon', null],
            ['arrow', 'Arrow', 'arrow-forward-outline'],
            ['line', 'Line', 'remove-outline'],
            ['speechBubble', 'Bubble', 'chatbubble-outline'],
          ] as [
            ShapeType,
            string,
            React.ComponentProps<typeof Ionicons>['name'] | null
          ][]).map(([type, label, icon]) => (
            <Pressable
              key={type}
              style={styles.addTextButton}
              onPress={() => addShape(type)}
            >
              {type === 'pentagon' || type === 'hexagon' ? (
                <Svg width={22} height={22} viewBox="0 0 24 24">
                  <Polygon
                    points={
                      type === 'pentagon'
                        ? '12,2 22,9 18,21 6,21 2,9'
                        : '6,2 18,2 23,12 18,22 6,22 1,12'
                    }
                    fill="none"
                    stroke={theme.lime}
                    strokeWidth={2}
                    strokeLinejoin="round"
                  />
                </Svg>
              ) : (
                <Ionicons
                  name={icon!}
                  size={21}
                  color={theme.lime}
                />
              )}
              <Text style={styles.addTextLabel}>{label}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
      </View>

      <View style={styles.toolDock}>
        <Pressable style={[styles.toolTab, activeTool === 'add' && styles.toolTabActive]} onPress={() => setActiveTool('add')}>
          <Ionicons name="add-circle-outline" size={20} color={activeTool === 'add' ? theme.lime : theme.muted} />
          <Text style={[styles.toolTabLabel, activeTool === 'add' && styles.toolTabLabelActive]}>Add</Text>
        </Pressable>
        <Pressable style={[styles.toolTab, activeTool === 'edit' && styles.toolTabActive]} onPress={() => setActiveTool('edit')}>
          <Ionicons name="options-outline" size={20} color={activeTool === 'edit' ? theme.lime : theme.muted} />
          <Text style={[styles.toolTabLabel, activeTool === 'edit' && styles.toolTabLabelActive]}>Edit</Text>
        </Pressable>
        <Pressable style={[styles.toolTab, activeTool === 'arrange' && styles.toolTabActive]} onPress={() => setActiveTool('arrange')}>
          <Ionicons name="layers-outline" size={20} color={activeTool === 'arrange' ? theme.lime : theme.muted} />
          <Text style={[styles.toolTabLabel, activeTool === 'arrange' && styles.toolTabLabelActive]}>Arrange</Text>
        </Pressable>
        <Pressable style={[styles.toolTab, activeTool === 'canvas' && styles.toolTabActive]} onPress={() => setActiveTool('canvas')}>
          <Ionicons name="color-palette-outline" size={20} color={activeTool === 'canvas' ? theme.lime : theme.muted} />
          <Text style={[styles.toolTabLabel, activeTool === 'canvas' && styles.toolTabLabelActive]}>Canvas</Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.controlsScroll}
        contentContainerStyle={styles.controlsContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {activeTool === 'edit' && (
          <>
        {selectedElement?.type === 'text' && (
          <View style={styles.panel}>
            <View style={styles.panelHeading}>
              <Text style={styles.panelTitle}>EDIT TEXT</Text>
              <Pressable onPress={deleteSelected}>
                <Ionicons name="trash-outline" size={19} color="#FF7777" />
              </Pressable>
            </View>

            <Text style={styles.controlLabel}>PRECISE POSITION & SIZE</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              <NumericField label="X POSITION (%)" value={selectedElement.x} min={0} max={100} onCommit={(x) => updateElement({ x })} />
              <NumericField label="Y POSITION (%)" value={selectedElement.y} min={0} max={100} onCommit={(y) => updateElement({ y })} />
              <NumericField label="WIDTH (PX)" value={selectedElement.width ?? 280} min={20} max={2000} onCommit={(width) => updateElement({ width })} />
              <NumericField label="HEIGHT (PX)" value={selectedElement.height ?? 100} min={20} max={2000} onCommit={(height) => updateElement({ height })} />
              <NumericField label="ROTATION (°)" value={selectedElement.rotation ?? 0} min={-360} max={360} onCommit={(rotation) => updateElement({ rotation })} />
              <NumericField label="FONT SIZE" value={selectedElement.fontSize} min={12} max={240} onCommit={(fontSize) => updateElement({ fontSize })} />
            </View>
            <RotationPresets
              value={selectedElement.rotation ?? 0}
              onChange={(rotation) => updateElement({ rotation })}
            />

            <TextInput
              value={selectedElement.content}
              onChangeText={(content) => {
                updateElement({ content });
                setTextSelection((current) => ({
                  start: Math.min(current.start, content.length),
                  end: Math.min(current.end, content.length),
                }));
              }}
              onSelectionChange={({ nativeEvent: { selection } }) =>
                setTextSelection(selection)
              }
              placeholder="Type something..."
              placeholderTextColor={theme.dim}
              style={styles.textInput}
              selectionColor={theme.lime}
              multiline
            />

            <View style={styles.controlHeading}>
              <Text style={styles.controlLabel}>FONT SIZE</Text>
              <Text style={styles.controlValue}>
                {selectedElement.fontSize}
              </Text>
            </View>

            <View style={styles.sizeControls}>
              <Pressable
                style={styles.sizeButton}
                onPress={() =>
                  updateElement({
                    fontSize: Math.max(12, selectedElement.fontSize - 4),
                  })
                }
              >
                <Ionicons name="remove" size={19} color={theme.white} />
              </Pressable>

              <View style={styles.sizeTrack}>
                <View
                  style={[
                    styles.sizeFill,
                    {
                      width: `${Math.min(
                        100,
                        (selectedElement.fontSize / 100) * 100
                      )}%`,
                    },
                  ]}
                />
              </View>

              <Pressable
                style={styles.sizeButton}
                onPress={() =>
                  updateElement({
                    fontSize: Math.min(100, selectedElement.fontSize + 4),
                  })
                }
              >
                <Ionicons name="add" size={19} color={theme.white} />
              </Pressable>
            </View>

            <Text style={styles.controlLabel}>TEXT COLOUR</Text>
            <View style={styles.swatches}>
              {colors.map((color) => (
                <Pressable
                  key={color}
                  onPress={() => updateElement({ color })}
                  style={[
                    styles.swatch,
                    { backgroundColor: color },
                    selectedElement.color === color && styles.swatchSelected,
                  ]}
                />
              ))}
            </View>

            <Text style={styles.controlLabel}>TEXT FILL MODE</Text>
            <View style={styles.alignmentRow}>
              {(['solid', 'linear', 'radial'] as const).map((mode) => (
                <Pressable
                  key={`text-fill-${mode}`}
                  onPress={() => updateElement({
                    fill: {
                      type: mode,
                      colors:
                        mode === 'solid'
                          ? [selectedElement.color]
                          : selectedElement.fill?.colors?.length
                            ? selectedElement.fill.colors
                            : [selectedElement.color, '#FFFFFF'],
                      angle: selectedElement.fill?.angle ?? 135,
                    },
                  })}
                  style={[
                    styles.alignmentButton,
                    (selectedElement.fill?.type ?? 'solid') === mode &&
                      styles.alignmentActive,
                  ]}
                >
                  <Text
                    style={{
                      color:
                        (selectedElement.fill?.type ?? 'solid') === mode
                          ? theme.lime
                          : theme.muted,
                      fontSize: 10,
                      fontWeight: '700',
                      textTransform: 'uppercase',
                    }}
                  >
                    {mode}
                  </Text>
                </Pressable>
              ))}
            </View>

            {(selectedElement.fill?.type === 'linear' ||
              selectedElement.fill?.type === 'radial') && (
              <>
                <Text style={styles.controlLabel}>GRADIENT START COLOUR</Text>
                <ColorPicker
                  label="TEXT GRADIENT START"
                  color={selectedElement.fill.colors[0] ?? selectedElement.color}
                  onChange={(color) => updateElement({
                    fill: {
                      ...selectedElement.fill!,
                      colors: [
                        color,
                        selectedElement.fill?.colors?.[1] ?? '#FFFFFF',
                      ],
                    },
                  })}
            onEyedropper={requestEyedropper}
                />

                <Text style={styles.controlLabel}>GRADIENT END COLOUR</Text>
                <ColorPicker
                  label="TEXT GRADIENT END"
                  color={selectedElement.fill.colors[1] ?? '#FFFFFF'}
                  onChange={(color) => updateElement({
                    fill: {
                      ...selectedElement.fill!,
                      colors: [
                        selectedElement.fill?.colors?.[0] ?? selectedElement.color,
                        color,
                      ],
                    },
                  })}
            onEyedropper={requestEyedropper}
                />

                {selectedElement.fill.type === 'linear' && (
                  <>
                    <Text style={styles.controlLabel}>GRADIENT DIRECTION</Text>
                    <View style={styles.alignmentRow}>
                      {[
                        { label: 'HORIZONTAL', angle: 0 },
                        { label: 'VERTICAL', angle: 90 },
                        { label: 'DIAGONAL', angle: 135 },
                        { label: 'REVERSE', angle: 45 },
                      ].map((direction) => (
                        <Pressable
                          key={`text-direction-${direction.label}`}
                          onPress={() => updateElement({
                            fill: {
                              ...selectedElement.fill!,
                              angle: direction.angle,
                            },
                          })}
                          style={[
                            styles.alignmentButton,
                            (selectedElement.fill?.angle ?? 135) === direction.angle &&
                              styles.alignmentActive,
                          ]}
                        >
                          <Text
                            style={{
                              color:
                                (selectedElement.fill?.angle ?? 135) === direction.angle
                                  ? theme.lime
                                  : theme.muted,
                              fontSize: 9,
                              fontWeight: '700',
                            }}
                          >
                            {direction.label}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </>
                )}
              </>
            )}

            <View style={styles.controlHeading}>
              <Text style={styles.controlLabel}>TEXT OPACITY</Text>
              <Text style={styles.controlValue}>
                {selectedElement.opacity ?? 100}%
              </Text>
            </View>
            <View style={styles.sizeControls}>
              <Pressable
                style={styles.sizeButton}
                onPress={() => updateElement({
                  opacity: Math.max(0, (selectedElement.opacity ?? 100) - 10),
                })}
              >
                <Ionicons name="remove" size={17} color={theme.white} />
              </Pressable>
              <View style={styles.sizeTrack}>
                <View style={[
                  styles.sizeFill,
                  { width: `${selectedElement.opacity ?? 100}%` },
                ]} />
              </View>
              <Pressable
                style={styles.sizeButton}
                onPress={() => updateElement({
                  opacity: Math.min(100, (selectedElement.opacity ?? 100) + 10),
                })}
              >
                <Ionicons name="add" size={17} color={theme.white} />
              </Pressable>
            </View>

            <View style={styles.controlHeading}>
              <Text style={styles.controlLabel}>TEXT BORDER WIDTH</Text>
              <Text style={styles.controlValue}>
                {selectedElement.borderWidth ?? 0}
              </Text>
            </View>
            <View style={styles.sizeControls}>
              <Pressable
                style={styles.sizeButton}
                onPress={() => updateElement({
                  borderWidth: Math.max(0, (selectedElement.borderWidth ?? 0) - 1),
                })}
              >
                <Ionicons name="remove" size={17} color={theme.white} />
              </Pressable>
              <View style={styles.sizeTrack}>
                <View style={[
                  styles.sizeFill,
                  { width: `${((selectedElement.borderWidth ?? 0) / 10) * 100}%` },
                ]} />
              </View>
              <Pressable
                style={styles.sizeButton}
                onPress={() => updateElement({
                  borderWidth: Math.min(10, (selectedElement.borderWidth ?? 0) + 1),
                })}
              >
                <Ionicons name="add" size={17} color={theme.white} />
              </Pressable>
            </View>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              <NumericField label="OPACITY (%)" value={selectedElement.opacity ?? 100} min={0} max={100} onCommit={(opacity) => updateElement({ opacity })} />
              <NumericField label="BORDER WIDTH" value={selectedElement.borderWidth ?? 0} min={0} max={10} onCommit={(borderWidth) => updateElement({ borderWidth })} />
            </View>

            <Text style={styles.controlLabel}>TEXT BORDER COLOUR</Text>
            <View style={styles.swatches}>
              {colors.map((color) => (
                <Pressable
                  key={`text-border-${color}`}
                  onPress={() => updateElement({ borderColor: color })}
                  style={[
                    styles.swatch,
                    { backgroundColor: color },
                    (selectedElement.borderColor ?? '#FFFFFF') === color &&
                      styles.swatchSelected,
                  ]}
                />
              ))}
            </View>

            <Pressable
              onPress={() => updateElement({ borderWidth: 0 })}
              style={[
                styles.alignmentButton,
                { alignSelf: 'flex-start', marginBottom: 10 },
                (selectedElement.borderWidth ?? 0) === 0 && styles.alignmentActive,
              ]}
            >
              <Text style={{
                color: (selectedElement.borderWidth ?? 0) === 0 ? theme.lime : theme.muted,
                fontSize: 10,
                fontWeight: '700',
              }}>
                NO BORDER
              </Text>
            </Pressable>

            <Text style={styles.controlLabel}>TEXT BORDER STYLE</Text>
            <View style={styles.alignmentRow}>
              {(['solid', 'dashed', 'dotted'] as const).map((style) => (
                <Pressable
                  key={style}
                  onPress={() => updateElement({ borderStyle: style })}
                  style={[
                    styles.alignmentButton,
                    (selectedElement.borderStyle ?? 'solid') === style &&
                      styles.alignmentActive,
                  ]}
                >
                  <Text style={{
                    color: (selectedElement.borderStyle ?? 'solid') === style
                      ? theme.lime : theme.muted,
                    fontSize: 10,
                    fontWeight: '700',
                  }}>
                    {style.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.controlLabel}>ALIGNMENT</Text>
            <View style={styles.alignmentRow}>
              {([
                ['left', 'menu-outline'],
                ['center', 'reorder-three-outline'],
                ['right', 'menu-outline'],
              ] as const).map(([align, icon]) => (
                <Pressable
                  key={align}
                  onPress={() => updateElement({ align })}
                  style={[
                    styles.alignmentButton,
                    selectedElement.align === align &&
                      styles.alignmentActive,
                  ]}
                >
                  <Ionicons
                    name={icon}
                    size={19}
                    color={
                      selectedElement.align === align ? theme.lime : theme.muted
                    }
                  />
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {selectedElement?.type === 'image' && (
          <View style={styles.panel}>
            <View style={styles.panelHeading}>
              <Text style={styles.panelTitle}>EDIT IMAGE</Text>
              <Pressable onPress={deleteSelected}>
                <Ionicons name="trash-outline" size={19} color="#FF7777" />
              </Pressable>
            </View>

            <Pressable
              style={[styles.alignmentButton, { alignSelf: 'flex-start', marginBottom: 14 }]}
              onPress={async () => {
                const result = await ImagePicker.launchImageLibraryAsync({
                  mediaTypes: ['images'],
                  allowsEditing: false,
                  quality: 1,
                });

                if (!result.canceled && result.assets?.[0]) {
                  const asset = result.assets[0];
                  const permanentUri = await persistImage(asset);
                  if (!permanentUri) return;
                  updateElement({ uri: permanentUri });
                }
              }}
            >
              <Ionicons name="image-outline" size={17} color={theme.lime} />
              <Text style={{ color: theme.lime, fontSize: 11, fontWeight: '700' }}>
                REPLACE IMAGE
              </Text>
            </Pressable>

            <Text style={styles.controlLabel}>PRECISE POSITION, SIZE & ROTATION</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              <NumericField label="X POSITION (%)" value={selectedElement.x} min={0} max={100} onCommit={(x) => updateElement({ x })} />
              <NumericField label="Y POSITION (%)" value={selectedElement.y} min={0} max={100} onCommit={(y) => updateElement({ y })} />
              <NumericField label="WIDTH (PX)" value={selectedElement.width} min={20} max={2000} onCommit={(width) => updateElement({ width })} />
              <NumericField label="HEIGHT (PX)" value={selectedElement.height} min={20} max={2000} onCommit={(height) => updateElement({ height })} />
              <NumericField label="ROTATION (°)" value={selectedElement.rotation ?? 0} min={-360} max={360} onCommit={(rotation) => updateElement({ rotation })} />
              <NumericField label="OPACITY (%)" value={selectedElement.opacity ?? 100} min={0} max={100} onCommit={(opacity) => updateElement({ opacity })} />
            </View>
            <RotationPresets
              value={selectedElement.rotation ?? 0}
              onChange={(rotation) => updateElement({ rotation })}
            />

            <Text style={styles.controlLabel}>IMAGE FIT</Text>
            <View style={styles.alignmentRow}>
              {([
                ['contain', 'CONTAIN'],
                ['cover', 'COVER'],
                ['fill', 'STRETCH'],
              ] as const).map(([fit, label]) => (
                <Pressable
                  key={fit}
                  onPress={() => updateElement({ fit })}
                  style={[
                    styles.alignmentButton,
                    { flex: 1 },
                    (selectedElement.fit ?? 'contain') === fit &&
                      styles.alignmentActive,
                  ]}
                >
                  <Text style={{
                    color: (selectedElement.fit ?? 'contain') === fit
                      ? theme.lime : theme.muted,
                    fontSize: 10,
                    fontWeight: '700',
                  }}>
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.controlHeading}>
              <Text style={styles.controlLabel}>IMAGE OPACITY</Text>
              <Text style={styles.controlValue}>{selectedElement.opacity ?? 100}%</Text>
            </View>
            <View style={styles.sizeControls}>
              <Pressable
                style={styles.sizeButton}
                onPress={() => updateElement({
                  opacity: Math.max(0, (selectedElement.opacity ?? 100) - 10),
                })}
              >
                <Ionicons name="remove" size={17} color={theme.white} />
              </Pressable>
              <View style={styles.sizeTrack}>
                <View style={[
                  styles.sizeFill,
                  { width: `${selectedElement.opacity ?? 100}%` },
                ]} />
              </View>
              <Pressable
                style={styles.sizeButton}
                onPress={() => updateElement({
                  opacity: Math.min(100, (selectedElement.opacity ?? 100) + 10),
                })}
              >
                <Ionicons name="add" size={17} color={theme.white} />
              </Pressable>
            </View>

            <Text style={styles.controlLabel}>IMAGE BORDER</Text>
            <NumericField
              label="BORDER WIDTH"
              value={selectedElement.borderWidth ?? 0}
              min={0}
              max={20}
              onCommit={(borderWidth) => updateElement({ borderWidth })}
            />
            <NumericField
              label="CORNER RADIUS"
              value={selectedElement.cornerRadius ?? 4}
              min={0}
              max={100}
              onCommit={(cornerRadius) => updateElement({ cornerRadius })}
            />

            <Text style={styles.controlLabel}>BORDER COLOUR</Text>
            <View style={styles.swatches}>
              {colors.map((color) => (
                <Pressable
                  key={`image-border-${color}`}
                  onPress={() => updateElement({ borderColor: color })}
                  style={[
                    styles.swatch,
                    { backgroundColor: color },
                    selectedElement.borderColor === color &&
                      styles.swatchSelected,
                  ]}
                />
              ))}
            </View>

            <Pressable
              onPress={() => updateElement({ borderWidth: 0 })}
              style={[
                styles.alignmentButton,
                { alignSelf: 'flex-start', marginBottom: 10 },
                (selectedElement.borderWidth ?? 0) === 0 &&
                  styles.alignmentActive,
              ]}
            >
              <Text style={{
                color: (selectedElement.borderWidth ?? 0) === 0
                  ? theme.lime : theme.muted,
                fontSize: 10,
                fontWeight: '700',
              }}>
                NO BORDER
              </Text>
            </Pressable>
          </View>
        )}

        {selectedElement &&
          selectedElement.type !== 'text' &&
          selectedElement.type !== 'image' && (
          <View style={styles.panel}>
            <View style={styles.panelHeading}>
              <Text style={styles.panelTitle}>
                EDIT {selectedElement.type.toUpperCase()}
              </Text>
              <Pressable onPress={deleteSelected}>
                <Ionicons name="trash-outline" size={19} color="#FF7777" />
              </Pressable>
            </View>


            {true && (
              <>
                <Text style={styles.controlLabel}>PRECISE POSITION, SIZE & ROTATION</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                  <NumericField label="X POSITION (%)" value={selectedElement.x} min={0} max={100} onCommit={(x) => updateElement({ x })} />
                  <NumericField label="Y POSITION (%)" value={selectedElement.y} min={0} max={100} onCommit={(y) => updateElement({ y })} />
                  <NumericField label="WIDTH (PX)" value={selectedElement.width} min={40} max={900} onCommit={(width) => updateElement({ width })} />
                  <NumericField label="HEIGHT (PX)" value={selectedElement.height} min={40} max={1200} onCommit={(height) => updateElement({ height })} />
                  <NumericField label="ROTATION (°)" value={selectedElement.rotation ?? 0} min={-360} max={360} onCommit={(rotation) => updateElement({ rotation })} />
                </View>
                <RotationPresets
                  value={selectedElement.rotation ?? 0}
                  onChange={(rotation) => updateElement({ rotation })}
                />
              </>
            )}

            <Text style={styles.controlLabel}>FILL</Text>
            <View style={styles.alignmentRow}>
              {(['solid', 'gradient'] as const).map((mode) => (
                <Pressable
                  key={mode}
                  onPress={() => updateElement({
                    fill: mode === 'solid'
                      ? { type: 'solid', colors: [selectedElement.color] }
                      : {
                          type: selectedElement.fill?.type === 'radial'
                            ? 'radial' : 'linear',
                          colors: selectedElement.fill?.colors?.length
                            ? selectedElement.fill.colors
                            : [selectedElement.color, '#FFFFFF'],
                          angle: selectedElement.fill?.angle ?? 45,
                        },
                  })}
                  style={[
                    styles.alignmentButton,
                    {
                      flex: 1,
                      backgroundColor:
                        (mode === 'solid'
                          ? !selectedElement.fill ||
                            selectedElement.fill.type === 'solid'
                          : selectedElement.fill?.type === 'linear' ||
                            selectedElement.fill?.type === 'radial')
                          ? theme.panel2 : theme.panel,
                    },
                  ]}
                >
                  <Text style={{
                    color:
                      (mode === 'solid'
                        ? !selectedElement.fill ||
                          selectedElement.fill.type === 'solid'
                        : selectedElement.fill?.type === 'linear' ||
                          selectedElement.fill?.type === 'radial')
                        ? theme.lime : theme.muted,
                    fontSize: 12,
                    fontWeight: '700',
                  }}>
                    {mode === 'solid' ? 'SOLID COLOUR' : 'GRADIENT'}
                  </Text>
                </Pressable>
              ))}
            </View>

            {selectedElement.type !== 'line' && (
              <>
                <Text style={styles.controlLabel}>PHOTO FILL</Text>
                <Pressable
                  style={[
                    styles.alignmentButton,
                    {
                      alignSelf: 'flex-start',
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 8,
                      marginBottom: 12,
                    },
                    selectedElement.fill?.type === 'image' &&
                      styles.alignmentActive,
                  ]}
                  onPress={async () => {
                    const result = await ImagePicker.launchImageLibraryAsync({
                      mediaTypes: ['images'],
                      allowsEditing: false,
                      quality: 1,
                    });

                    if (!result.canceled && result.assets?.[0]) {
                      const permanentUri = await persistImage(result.assets[0]);
                      if (!permanentUri) return;

                      updateElement({
                        fill: {
                          type: 'image',
                          colors: [],
                          uri: permanentUri,
                          fit: 'cover',
                          scale: 1,
                          offsetX: 0,
                          offsetY: 0,
                        },
                      });
                    }
                  }}
                >
                  <Ionicons name="image-outline" size={17} color={theme.lime} />
                  <Text style={{
                    color: theme.lime,
                    fontSize: 11,
                    fontWeight: '700',
                  }}>
                    {selectedElement.fill?.type === 'image'
                      ? 'REPLACE FILL PHOTO'
                      : 'CHOOSE FILL PHOTO'}
                  </Text>
                </Pressable>

                {selectedElement.fill?.type === 'image' && (
                  <>
                    <Text style={styles.controlLabel}>PHOTO FIT</Text>
                    <View style={styles.alignmentRow}>
                      {(['cover', 'contain'] as const).map((fit) => (
                        <Pressable
                          key={`photo-fit-${fit}`}
                          onPress={() => updateElement({
                            fill: {
                              ...selectedElement.fill!,
                              fit,
                            },
                          })}
                          style={[
                            styles.alignmentButton,
                            { flex: 1 },
                            (selectedElement.fill?.fit ?? 'cover') === fit &&
                              styles.alignmentActive,
                          ]}
                        >
                          <Text style={{
                            color: (selectedElement.fill?.fit ?? 'cover') === fit
                              ? theme.lime : theme.muted,
                            fontSize: 11,
                            fontWeight: '700',
                          }}>
                            {fit.toUpperCase()}
                          </Text>
                        </Pressable>
                      ))}
                    </View>

                    <PhotoPositionControls
                      fill={selectedElement.fill!}
                      onChange={(updates) => updateElement({
                        fill: {
                          ...selectedElement.fill!,
                          ...updates,
                        },
                      })}
                    />

                    <Text style={styles.controlLabel}>PHOTO COLOUR OVERLAY</Text>
                    <ColorPicker
                      label="OVERLAY COLOUR"
                      color={selectedElement.fill.overlayColor ?? '#FFFFFF'}
                      onChange={(overlayColor) => updateElement({
                        fill: {
                          ...selectedElement.fill!,
                          overlayColor,
                        },
                      })}
            onEyedropper={requestEyedropper}
                    />
                    <NumericField
                      label="OVERLAY OPACITY (%)"
                      value={selectedElement.fill.overlayOpacity ?? 0}
                      min={0}
                      max={100}
                      onCommit={(overlayOpacity) => updateElement({
                        fill: {
                          ...selectedElement.fill!,
                          overlayOpacity,
                        },
                      })}
                    />

                    <Pressable
                      style={[
                        styles.alignmentButton,
                        { alignSelf: 'flex-start', marginBottom: 12 },
                      ]}
                      onPress={() => {
                        updateElement({
                          fill: {
                            type: 'solid',
                            colors: [selectedElement.color],
                          },
                        });
                      }}
                    >
                      <Text style={{
                        color: theme.muted,
                        fontSize: 10,
                        fontWeight: '700',
                      }}>
                        REMOVE PHOTO FILL
                      </Text>
                    </Pressable>
                  </>
                )}
              </>
            )}

            {(!selectedElement.fill ||
              selectedElement.fill.type === 'solid') && (
              <>
                <Text style={styles.controlLabel}>CHOOSE COLOUR</Text>
                <ColorPicker
                  label="CUSTOM SOLID COLOUR"
                  color={selectedElement.color}
                  onChange={(color) => updateElement({
                    color,
                    fill: { type: 'solid', colors: [color] },
                  })}
            onEyedropper={requestEyedropper}
                />
                <View style={styles.swatches}>
                  {colors.map((color) => (
                    <Pressable
                      key={`solid-${color}`}
                      onPress={() => {
                        updateElement({
                          color,
                          fill: { type: 'solid', colors: [color] },
                        });
                      }}
                      style={[
                        styles.swatch,
                        { backgroundColor: color },
                        selectedElement.color === color &&
                          styles.swatchSelected,
                      ]}
                    />
                  ))}
                </View>
              </>
            )}

            {(selectedElement.fill?.type === 'linear' ||
              selectedElement.fill?.type === 'radial') && (
              <>
                <Text style={styles.controlLabel}>GRADIENT STYLE</Text>
                <View style={styles.alignmentRow}>
                  {(['linear', 'radial'] as const).map((type) => (
                    <Pressable
                      key={`gradient-style-${type}`}
                      onPress={() => updateElement({
                        fill: {
                          ...selectedElement.fill!,
                          type,
                        },
                      })}
                      style={[
                        styles.alignmentButton,
                        selectedElement.fill?.type === type &&
                          styles.alignmentActive,
                      ]}
                    >
                      <Text style={{
                        color: selectedElement.fill?.type === type
                          ? theme.lime : theme.muted,
                        fontSize: 11,
                        fontWeight: '700',
                      }}>
                        {type === 'linear' ? 'LINEAR' : 'RADIAL'}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={styles.controlLabel}>GRADIENT PRESETS</Text>
                <View style={styles.swatches}>
                  {([
                    ['Sunset', '#FF6B6B', '#FFD166'],
                    ['Ocean', '#64B5F6', '#C792EA'],
                    ['Fresh', '#C8F36B', '#64B5F6'],
                    ['Ember', '#FF6B6B', '#C792EA'],
                  ] as const).map(([name, first, second]) => (
                    <Pressable
                      key={name}
                      onPress={() => updateElement({
                        fill: {
                          type: selectedElement.fill?.type === 'radial'
                            ? 'radial' : 'linear',
                          colors: [first, second],
                          angle: selectedElement.fill?.angle ?? 45,
                        },
                      })}
                      style={{
                        width: '22%',
                        marginBottom: 12,
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <View style={{
                        width: '100%',
                        height: 30,
                        borderRadius: 8,
                        backgroundColor: first,
                        borderWidth: 2,
                        borderColor:
                          selectedElement.fill?.colors?.[0] === first &&
                          selectedElement.fill?.colors?.[1] === second
                            ? theme.lime : theme.border,
                        overflow: 'hidden',
                      }}>
                        <Svg
                          width="100%"
                          height="30"
                          viewBox="0 0 100 30"
                          preserveAspectRatio="none"
                        >
                          <Defs>
                            <LinearGradient
                              id={`preset-${name}`}
                              x1="0%"
                              y1="0%"
                              x2="100%"
                              y2="100%"
                            >
                              <Stop offset="0%" stopColor={first} />
                              <Stop offset="100%" stopColor={second} />
                            </LinearGradient>
                          </Defs>
                          <Rect
                            x="0"
                            y="0"
                            width="100"
                            height="30"
                            fill={`url(#preset-${name})`}
                          />
                        </Svg>
                      </View>
                      <Text style={{ color: theme.muted, fontSize: 10 }}>
                        {name}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={styles.controlLabel}>GRADIENT DIRECTION</Text>
                <View style={styles.alignmentRow}>
                  {[
                    { label: 'HORIZONTAL', angle: 0 },
                    { label: 'VERTICAL', angle: 90 },
                    { label: 'DIAGONAL', angle: 135 },
                    { label: 'REVERSE', angle: 45 },
                  ].map((direction) => (
                    <Pressable
                      key={direction.label}
                      onPress={() => updateElement({
                        fill: {
                          ...selectedElement.fill!,
                          angle: direction.angle,
                        },
                      })}
                      style={[
                        styles.alignmentButton,
                        (selectedElement.fill?.angle ?? 135) === direction.angle &&
                          styles.alignmentActive,
                      ]}
                    >
                      <Text style={{
                        color: (selectedElement.fill?.angle ?? 135) === direction.angle
                          ? theme.lime : theme.muted,
                        fontSize: 9,
                        fontWeight: '700',
                      }}>
                        {direction.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={styles.controlLabel}>START COLOUR</Text>
                <ColorPicker
                  label="CUSTOM GRADIENT START"
                  color={selectedElement.fill?.colors?.[0] ?? selectedElement.color}
                  onChange={(color) => updateElement({
                    fill: {
                      ...selectedElement.fill!,
                      colors: [
                        color,
                        selectedElement.fill?.colors?.[1] ?? '#FFFFFF',
                      ],
                    },
                  })}
            onEyedropper={requestEyedropper}
                />
                <View style={styles.swatches}>
                  {colors.map((color) => (
                    <Pressable
                      key={`gradient-start-${color}`}
                      onPress={() => updateElement({
                        fill: {
                          ...selectedElement.fill!,
                          colors: [
                            color,
                            selectedElement.fill?.colors?.[1] ?? '#FFFFFF',
                          ],
                        },
                      })}
                      style={[
                        styles.swatch,
                        { backgroundColor: color },
                        selectedElement.fill?.colors?.[0] === color &&
                          styles.swatchSelected,
                      ]}
                    />
                  ))}
                </View>

                <Text style={styles.controlLabel}>END COLOUR</Text>
                <ColorPicker
                  label="CUSTOM GRADIENT END"
                  color={selectedElement.fill?.colors?.[1] ?? '#FFFFFF'}
                  onChange={(color) => updateElement({
                    fill: {
                      ...selectedElement.fill!,
                      colors: [
                        selectedElement.fill?.colors?.[0] ?? selectedElement.color,
                        color,
                      ],
                    },
                  })}
            onEyedropper={requestEyedropper}
                />
                <View style={styles.swatches}>
                  {colors.map((color) => (
                    <Pressable
                      key={`gradient-end-${color}`}
                      onPress={() => updateElement({
                        fill: {
                          ...selectedElement.fill!,
                          colors: [
                            selectedElement.fill?.colors?.[0] ??
                              selectedElement.color,
                            color,
                          ],
                        },
                      })}
                      style={[
                        styles.swatch,
                        { backgroundColor: color },
                        selectedElement.fill?.colors?.[1] === color &&
                          styles.swatchSelected,
                      ]}
                    />
                  ))}
                </View>
              </>
            )}

            <View style={styles.controlHeading}>
              <Text style={styles.controlLabel}>OPACITY</Text>
              <Text style={styles.controlValue}>
                {selectedElement.opacity ?? 100}%
              </Text>
            </View>
            <View style={styles.sizeControls}>
              <Pressable
                style={styles.sizeButton}
                onPress={() => updateElement({
                  opacity: Math.max(0, (selectedElement.opacity ?? 100) - 10),
                })}
              >
                <Ionicons name="remove" size={17} color={theme.white} />
              </Pressable>
              <View style={styles.sizeTrack}>
                <View style={[
                  styles.sizeFill,
                  { width: `${selectedElement.opacity ?? 100}%` },
                ]} />
              </View>
              <Pressable
                style={styles.sizeButton}
                onPress={() => updateElement({
                  opacity: Math.min(100, (selectedElement.opacity ?? 100) + 10),
                })}
              >
                <Ionicons name="add" size={17} color={theme.white} />
              </Pressable>
            </View>

            <View style={styles.controlHeading}>
              <Text style={styles.controlLabel}>BORDER THICKNESS</Text>
              <Text style={styles.controlValue}>
                {selectedElement.borderWidth ?? 0}
              </Text>
            </View>
            <View style={styles.sizeControls}>
              <Pressable
                style={styles.sizeButton}
                onPress={() => updateElement({
                  borderWidth: Math.max(0, (selectedElement.borderWidth ?? 0) - 1),
                })}
              >
                <Ionicons name="remove" size={17} color={theme.white} />
              </Pressable>
              <View style={styles.sizeTrack}>
                <View style={[
                  styles.sizeFill,
                  { width: `${((selectedElement.borderWidth ?? 0) / 20) * 100}%` },
                ]} />
              </View>
              <Pressable
                style={styles.sizeButton}
                onPress={() => updateElement({
                  borderWidth: Math.min(20, (selectedElement.borderWidth ?? 0) + 1),
                })}
              >
                <Ionicons name="add" size={17} color={theme.white} />
              </Pressable>
            </View>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              <NumericField label="OPACITY (%)" value={selectedElement.opacity ?? 100} min={0} max={100} onCommit={(opacity) => updateElement({ opacity })} />
              <NumericField label="BORDER WIDTH" value={selectedElement.borderWidth ?? 0} min={0} max={20} onCommit={(borderWidth) => updateElement({ borderWidth })} />
            </View>

            {selectedElement.type === 'rectangle' && (
              <NumericField
                label="CORNER RADIUS"
                value={selectedElement.cornerRadius ?? 4}
                min={0}
                max={100}
                onCommit={(cornerRadius) => updateElement({ cornerRadius })}
              />
            )}

            <Text style={styles.controlLabel}>BORDER COLOUR</Text>
            <View style={styles.swatches}>
              {colors.map((color) => (
                <Pressable
                  key={`border-${color}`}
                  onPress={() => updateElement({ borderColor: color })}
                  style={[
                    styles.swatch,
                    { backgroundColor: color },
                    (selectedElement.borderColor ?? '#FFFFFF') === color &&
                      styles.swatchSelected,
                  ]}
                />
              ))}
            </View>

            <Pressable
              onPress={() => updateElement({ borderWidth: 0 })}
              style={[
                styles.alignmentButton,
                { alignSelf: 'flex-start', marginBottom: 10 },
                (selectedElement.borderWidth ?? 0) === 0 && styles.alignmentActive,
              ]}
            >
              <Text style={{
                color: (selectedElement.borderWidth ?? 0) === 0 ? theme.lime : theme.muted,
                fontSize: 10,
                fontWeight: '700',
              }}>
                NO BORDER
              </Text>
            </Pressable>

            <Text style={styles.controlLabel}>BORDER STYLE</Text>
            <View style={styles.alignmentRow}>
              {(['solid', 'dashed', 'dotted'] as const).map((style) => (
                <Pressable
                  key={`shape-border-${style}`}
                  onPress={() => updateElement({ borderStyle: style })}
                  style={[
                    styles.alignmentButton,
                    (selectedElement.borderStyle ?? 'solid') === style &&
                      styles.alignmentActive,
                  ]}
                >
                  <Text style={{
                    color: (selectedElement.borderStyle ?? 'solid') === style
                      ? theme.lime : theme.muted,
                    fontSize: 10,
                    fontWeight: '700',
                  }}>
                    {style.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {selectedElement?.type === 'text' ? (
          <>
            <TextTypographyControls
              value={selectedElement}
              onChange={(patch) => updateElement(patch)}
            />
            {textSelection.end > textSelection.start && selectedTextValue ? (
              <View style={{ marginTop: 10 }}>
                <Text style={styles.controlLabel}>SELECTED TEXT STYLE</Text>
                <Text style={{ color: theme.muted, fontSize: 10, marginBottom: 10 }}>
                  {textSelection.end - textSelection.start} characters selected
                </Text>

                <ColorPicker
                  label="TEXT COLOUR"
                  color={selectedTextValue.color}
                  onChange={(color) => applyTextRangePatch({ color })}
            onEyedropper={requestEyedropper}
                />

                <TextTypographyControls
                  value={selectedTextValue}
                  onChange={(patch) =>
                    applyTextRangePatch(patch as Partial<TextStyleRange>)
                  }
                />

                {selectedTextValue.textDecoration === 'underline' ? (
                  <ColorPicker
                    label="UNDERLINE COLOUR"
                    color={selectedTextValue.underlineColor ?? selectedTextValue.color}
                    onChange={(underlineColor) =>
                      applyTextRangePatch({ underlineColor })
                    }
            onEyedropper={requestEyedropper}
                  />
                ) : null}

                {selectedTextValue.textDecoration === 'line-through' ? (
                  <ColorPicker
                    label="STRIKETHROUGH COLOUR"
                    color={selectedTextValue.strikethroughColor ?? selectedTextValue.color}
                    onChange={(strikethroughColor) =>
                      applyTextRangePatch({ strikethroughColor })
                    }
            onEyedropper={requestEyedropper}
                  />
                ) : null}
              </View>
            ) : null}
            {selectedElement.textDecoration === 'underline' ? (
              <ColorPicker
                label="UNDERLINE COLOUR"
                color={selectedElement.underlineColor ?? selectedElement.color}
                onChange={(underlineColor) => updateElement({ underlineColor })}
            onEyedropper={requestEyedropper}
              />
            ) : null}
            {selectedElement.textDecoration === 'line-through' ? (
              <ColorPicker
                label="STRIKETHROUGH COLOUR"
                color={selectedElement.strikethroughColor ?? selectedElement.color}
                onChange={(strikethroughColor) => updateElement({ strikethroughColor })}
            onEyedropper={requestEyedropper}
              />
            ) : null}
          </>
        ) : null}

        {selectedElement ? (
          <ShadowControls
            value={selectedElement.effects?.shadow}
            onChange={(shadow) =>
              updateElement({
                effects: {
                  ...selectedElement.effects,
                  shadow,
                },
              })
            }
          />
        ) : null}

        {selectedElement ? (
          <DepthControls
            value={selectedElement.effects?.depth}
            onChange={(depth) =>
              updateElement({
                effects: {
                  ...selectedElement.effects,
                  depth,
                },
              })
            }
            onEyedropper={requestEyedropper}
          />
        ) : null}

        {selectedElement ? (
          <GlowControls
            value={selectedElement.effects?.glow}
            onChange={(glow) =>
              updateElement({
                effects: {
                  ...selectedElement.effects,
                  glow,
                },
              })
            }
            onEyedropper={requestEyedropper}
          />
        ) : null}

        {selectedElement ? (
          <ReflectionControls
            textOnly={selectedElement.type === 'text'}
            value={selectedElement.effects?.reflection}
            onChange={(reflection) =>
              updateElement({
                effects: {
                  ...selectedElement.effects,
                  reflection,
                },
              })
            }
          />
        ) : null}



          </>
        )}

        {activeTool === 'canvas' && (
        <View style={styles.panel}>
          <Text style={styles.panelTitle}>BACKGROUND</Text>

          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
            <Pressable
              onPress={chooseBackgroundImage}
              style={[styles.alignmentButton, { flex: 1 }]}
            >
              <Text style={{ color: theme.lime, fontSize: 11, fontWeight: '700' }}>
                {design.backgroundImageUri ? 'CHANGE PHOTO' : 'ADD PHOTO'}
              </Text>
            </Pressable>

            {design.backgroundImageUri ? (
              <Pressable
                onPress={() => updateDesign({ backgroundImageUri: undefined })}
                style={styles.alignmentButton}
              >
                <Text style={{ color: theme.muted, fontSize: 11, fontWeight: '700' }}>
                  REMOVE PHOTO
                </Text>
              </Pressable>
            ) : null}
          </View>

          {design.backgroundImageUri ? (
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
              {(['cover', 'contain'] as const).map((fit) => (
                <Pressable
                  key={fit}
                  onPress={() => updateDesign({ backgroundImageFit: fit })}
                  style={[
                    styles.alignmentButton,
                    (design.backgroundImageFit ?? 'cover') === fit &&
                      styles.alignmentActive,
                  ]}
                >
                  <Text style={{
                    color: (design.backgroundImageFit ?? 'cover') === fit
                      ? theme.lime : theme.muted,
                    fontSize: 10,
                    fontWeight: '700',
                  }}>
                    {fit.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}

          {design.backgroundImageUri ? (
            <PhotoPositionControls
              fill={{
                type: 'image',
                colors: [],
                scale: design.backgroundImageScale ?? 1,
                offsetX: design.backgroundImageOffsetX ?? 0,
                offsetY: design.backgroundImageOffsetY ?? 0,
              }}
              onChange={(updates) => updateDesign({
                backgroundImageScale: updates.scale,
                backgroundImageOffsetX: updates.offsetX,
                backgroundImageOffsetY: updates.offsetY,
              })}
            />
          ) : null}

          <Text style={{
            color: theme.muted,
            fontSize: 10,
            fontWeight: '700',
            marginBottom: 8,
          }}>
            BASE COLOUR
          </Text>

          <View style={styles.swatches}>
            {backgrounds.map((color) => (
              <Pressable
                key={color}
                onPress={() => updateDesign({ background: color })}
                style={[
                  styles.swatch,
                  { backgroundColor: color },
                  design.background === color && styles.swatchSelected,
                ]}
              />
            ))}
          </View>

          <View style={{ marginTop: 14 }}>
            <ColorPicker
              label="CUSTOM BACKGROUND COLOUR"
              color={design.background}
              onChange={(color) => updateDesign({ background: color })}
            onEyedropper={requestEyedropper}
            />
          </View>

          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 16,
            marginBottom: 8,
          }}>
            <Text style={{
              color: theme.muted,
              fontSize: 10,
              fontWeight: '700',
            }}>
              PHOTO OVERLAY
            </Text>
            <Pressable
              onPress={() => updateDesign({ backgroundOverlay: undefined })}
            >
              <Text style={{ color: theme.muted, fontSize: 10, fontWeight: '700' }}>
                CLEAR
              </Text>
            </Pressable>
          </View>

          <View style={styles.swatches}>
            {backgrounds.map((color) => (
              <Pressable
                key={`overlay-${color}`}
                onPress={() => updateDesign({
                  backgroundOverlay: {
                    type: 'solid',
                    colors: [color],
                  },
                })}
                style={[
                  styles.swatch,
                  { backgroundColor: color },
                  design.backgroundOverlay?.type === 'solid' &&
                    design.backgroundOverlay.colors[0] === color &&
                    styles.swatchSelected,
                ]}
              />
            ))}
          </View>

          <View style={{ marginTop: 14 }}>
            <ColorPicker
              label="CUSTOM OVERLAY COLOUR"
              color={design.backgroundOverlay?.colors?.[0] ?? '#000000'}
              onChange={(color) => {
                const current = design.backgroundOverlay;

                updateDesign({
                  backgroundOverlay: current
                    ? {
                        ...current,
                        colors: current.type === 'solid'
                          ? [color]
                          : [color, ...(current.colors?.slice(1) ?? [])],
                      }
                    : {
                        type: 'solid',
                        colors: [color],
                      },
                });
              }}
            onEyedropper={requestEyedropper}
            />
          </View>

          <Text style={{
            color: theme.muted,
            fontSize: 10,
            fontWeight: '700',
            marginTop: 14,
            marginBottom: 8,
          }}>
            GRADIENT OVERLAYS
          </Text>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {[
              ['#090A0C', '#C8F36B'],
              ['#FF6B6B', '#FFD166'],
              ['#64B5F6', '#C792EA'],
              ['#000000', '#FFFFFF'],
            ].map((colors, index) => (
              <Pressable
                key={`gradient-${index}`}
                onPress={() => updateDesign({
                  backgroundOverlay: {
                    type: 'linear',
                    colors,
                  },
                })}
                style={{
                  width: 54,
                  height: 30,
                  borderRadius: 8,
                  overflow: 'hidden',
                  borderWidth: design.backgroundOverlay?.type === 'linear' &&
                    design.backgroundOverlay.colors.join('|') === colors.join('|')
                    ? 2 : 1,
                  borderColor: theme.lime,
                }}
              >
                <View style={{ flex: 1, flexDirection: 'row' }}>
                  <View style={{ flex: 1, backgroundColor: colors[0] }} />
                  <View style={{ flex: 1, backgroundColor: colors[1] }} />
                </View>
              </Pressable>
            ))}
          </View>

          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 7,
            marginTop: 14,
          }}>
            <Text style={{ color: theme.muted, fontSize: 10, fontWeight: '700' }}>
              OPACITY
            </Text>
            {[25, 50, 75, 100].map((value) => (
              <Pressable
                key={`opacity-${value}`}
                onPress={() => updateDesign({
                  backgroundOverlayOpacity: value / 100,
                })}
                style={[
                  styles.alignmentButton,
                  (design.backgroundOverlayOpacity ?? 0.5) === value / 100 &&
                    styles.alignmentActive,
                ]}
              >
                <Text style={{
                  color: (design.backgroundOverlayOpacity ?? 0.5) === value / 100
                    ? theme.lime : theme.muted,
                  fontSize: 10,
                  fontWeight: '700',
                }}>
                  {value}%
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        )}

        {activeTool === 'arrange' && (
        <View style={styles.layersPanel}>
          <Text style={styles.panelTitle}>
            LAYERS · {design.elements.length}
          </Text>

          {selectedElement ? (
            <View style={{ marginBottom: 12 }}>
              <Text style={{
                color: theme.muted,
                fontSize: 9,
                fontWeight: '800',
                letterSpacing: 0.8,
                marginBottom: 8,
              }}>
                POSITION SELECTED LAYER
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
                {([
                  ['front', 'Bring to front', 'chevron-up'],
                  ['forward', 'Bring forward', 'arrow-up'],
                  ['backward', 'Send backward', 'arrow-down'],
                  ['back', 'Send to back', 'chevron-down'],
                ] as const).map(([position, label, icon]) => (
                  <Pressable
                    key={position}
                    onPress={() => positionLayer(selectedElement.id, position)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 5,
                      paddingHorizontal: 9,
                      paddingVertical: 8,
                      borderRadius: 8,
                      backgroundColor: theme.panel2,
                      borderWidth: 1,
                      borderColor: theme.border,
                    }}
                  >
                    <Ionicons name={icon} size={14} color={theme.lime} />
                    <Text style={{ color: theme.white, fontSize: 9, fontWeight: '700' }}>
                      {label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {design.elements.length === 0 ? (
            <Text style={styles.layerEmpty}>
              Add text to start building your design.
            </Text>
          ) : (
            [...design.elements].reverse().map((element) => (
              <Pressable
                key={element.id}
                onPress={() => {
                  setSelectedId(element.id);
                }}
                style={[
                  styles.layerRow,
                  selectedId === element.id && styles.layerSelected,
                ]}
              >
                {element.type === 'pentagon' ||
                element.type === 'hexagon' ? (
                  <Svg width={20} height={20} viewBox="0 0 24 24">
                    <Polygon
                      points={
                        element.type === 'pentagon'
                          ? '12,2 22,9 18,21 6,21 2,9'
                          : '6,2 18,2 23,12 18,22 6,22 1,12'
                      }
                      fill="none"
                      stroke={theme.lime}
                      strokeWidth={2}
                      strokeLinejoin="round"
                    />
                  </Svg>
                ) : (
                  <Ionicons
                    name={
                      element.type === 'text'
                        ? 'text-outline'
                        : element.type === 'image'
                          ? 'image-outline'
                          : element.type === 'rectangle'
                          ? 'square-outline'
                          : element.type === 'circle'
                            ? 'ellipse-outline'
                            : element.type === 'triangle'
                              ? 'triangle-outline'
                              : element.type === 'star'
                                ? 'star-outline'
                                : element.type === 'arrow'
                                  ? 'arrow-forward-outline'
                                  : element.type === 'line'
                                    ? 'remove-outline'
                                    : 'chatbubble-outline'
                    }
                    size={18}
                    color={theme.lime}
                  />
                )}
                <Text style={styles.layerName} numberOfLines={1}>
                  {element.type === 'text'
                    ? element.content || 'Empty text'
                    : element.type === 'image'
                      ? 'Image'
                      : element.type === 'speechBubble'
                      ? 'Speech bubble'
                      : element.type === 'rectangle'
                        ? 'Rectangle'
                        : element.type.charAt(0).toUpperCase() +
                          element.type.slice(1)}
                </Text>

                <View style={styles.layerActions}>
                  <Pressable
                    style={styles.layerAction}
                    onPress={() => moveLayer(element.id, 'up')}
                    disabled={design.elements.indexOf(element) === design.elements.length - 1}
                  >
                    <Ionicons name="chevron-up" size={17} color={theme.white} />
                  </Pressable>

                  <Pressable
                    style={styles.layerAction}
                    onPress={() => moveLayer(element.id, 'down')}
                    disabled={design.elements.indexOf(element) === 0}
                  >
                    <Ionicons name="chevron-down" size={17} color={theme.white} />
                  </Pressable>

                  <Pressable
                    style={styles.layerAction}
                    onPress={() => duplicateLayer(element)}
                  >
                    <Ionicons name="copy-outline" size={16} color={theme.lime} />
                  </Pressable>

                  <Pressable
                    style={styles.layerAction}
                    onPress={() => deleteLayer(element.id)}
                  >
                    <Ionicons name="trash-outline" size={16} color="#FF7777" />
                  </Pressable>
                </View>
              </Pressable>
            ))
          )}
        </View>
        )}
      </ScrollView>
    </View>
  );
}

function createStyles(theme: ThemeColors) {
  return StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bg,
  },
  topBar: {
    minHeight: 76,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    gap: 13,
    position: 'relative',
    zIndex: 50,
    elevation: 8,
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: theme.panel2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleArea: {
    flex: 1,
  },
  projectTitle: {
    color: theme.white,
    fontSize: 16,
    fontWeight: '800',
  },
  saveLabel: {
    color: theme.lime,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginTop: 4,
  },
  savedIcon: {
    width: 48,
    height: 48,
    borderRadius: 11,
    backgroundColor: theme.panel2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  workspace: {
    flex: 2.1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    justifyContent: 'center',
    gap: 9,
  },
  toolDock: {
    flexDirection: 'row', marginHorizontal: 12, marginBottom: 6,
    padding: 5, borderRadius: 16, borderWidth: 1,
    borderColor: theme.border, backgroundColor: theme.panel, gap: 5,
  },
  toolTab: {
    flex: 1, minHeight: 48, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center', gap: 3,
  },
  toolTabActive: { backgroundColor: theme.panel2 },
  toolTabLabel: { color: theme.muted, fontSize: 10, fontWeight: '600' },
  toolTabLabelActive: { color: theme.lime },
  controlsScroll: {
    flex: 1.15,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  controlsContent: {
    paddingHorizontal: 13,
    paddingTop: 10,
    paddingBottom: 24,
    gap: 12,
  },
  canvasHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eyebrow: {
    color: theme.muted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  dimensions: {
    color: theme.dim,
    fontSize: 11,
    fontWeight: '600',
  },
  canvasOuter: {
    padding: 10,
    borderRadius: 18,
    backgroundColor: theme.panel2,
    borderWidth: 1,
    borderColor: theme.border,
  },
  canvas: {
    width: '100%',
    borderRadius: 9,
    overflow: 'hidden',
    position: 'relative',
  },
  addToolsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
    paddingHorizontal: 1,
  },
  canvasElement: {
    position: 'absolute',
    width: '84%',
    borderWidth: 1,
    borderRadius: 4,
    padding: 3,
  },
  alignmentGuideVertical: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: theme.lime,
    zIndex: 100,
  },
  alignmentGuideHorizontal: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: theme.lime,
    zIndex: 100,
  },
  emptyCanvas: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyCanvasText: {
    color: theme.muted,
    fontSize: 12,
  },
  addTextButton: {
    width: 68,
    height: 58,
    borderRadius: 13,
    backgroundColor: theme.panel2,
    borderWidth: 1,
    borderColor: theme.border,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  addTextLabel: {
    color: theme.white,
    fontWeight: '700',
    fontSize: 10,
    letterSpacing: 0.2,
  },
  panel: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: theme.panel,
    borderWidth: 1,
    borderColor: theme.border,
    gap: 12,
  },
  panelHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  panelTitle: {
    color: theme.white,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.3,
  },
  textInput: {
    minHeight: 72,
    borderRadius: 12,
    padding: 13,
    color: theme.white,
    backgroundColor: theme.panel2,
    fontSize: 15,
    textAlignVertical: 'top',
  },
  controlHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  controlLabel: {
    color: theme.muted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  controlValue: {
    color: theme.lime,
    fontSize: 12,
    fontWeight: '800',
  },
  sizeControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sizeButton: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: theme.panel2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sizeTrack: {
    flex: 1,
    height: 5,
    borderRadius: 5,
    backgroundColor: theme.border,
    overflow: 'hidden',
  },
  sizeFill: {
    height: '100%',
    backgroundColor: theme.lime,
    borderRadius: 5,
  },
  swatches: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  swatch: {
    width: 29,
    height: 29,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.border,
  },
  swatchSelected: {
    borderColor: theme.lime,
    borderWidth: 3,
  },
  alignmentRow: {
    flexDirection: 'row',
    gap: 9,
  },
  alignmentButton: {
    width: 43,
    height: 38,
    borderRadius: 11,
    backgroundColor: theme.panel2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alignmentActive: {
    backgroundColor: theme.panel2,
    borderWidth: 1,
    borderColor: theme.lime,
  },
  layersPanel: {
    padding: 17,
    borderRadius: 18,
    backgroundColor: theme.panel,
    borderWidth: 1,
    borderColor: theme.border,
    gap: 12,
  },
  layerEmpty: {
    color: theme.muted,
    fontSize: 12,
  },
  layerRow: {
    minHeight: 43,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 10,
    borderRadius: 11,
    backgroundColor: theme.panel2,
  },
  layerSelected: {
    borderWidth: 1,
    borderColor: theme.lime,
  },
  layerName: {
    flex: 1,
    color: theme.white,
    fontSize: 12,
  },
  layerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  layerAction: {
    width: 29,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  });
}

// Define an 8th Wall XR Camera Pipeline Module that adds a cube to a threejs scene on startup.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import products from './data/products';
import { createProductInfoPanel } from './product-info-panel';

const modelsCatalog = [
  {
    id: "armchair",
    title: "ထိုင်ခုံ",
    image:
      "https://res.cloudinary.com/lfupufmw/image/upload/fl_preserve_transparency/v1785474502/arm_chair__furniture_gifpxl.jpg",
    model:
      "https://res.cloudinary.com/lfupufmw/image/upload/v1785474502/arm_chair__furniture_gifpxl.glb",
  },
  {
    id: "dresser",
    title: "အံဆွဲခုံ",
    image:
      "https://res.cloudinary.com/lfupufmw/image/upload/fl_preserve_transparency/v1785475097/furniture_-_dresser_rkhlpf.jpg",
    model:
      "https://res.cloudinary.com/lfupufmw/image/upload/v1785475097/furniture_-_dresser_rkhlpf.glb",
  },
  {
    id: "coffee-table",
    title: "ကော်ဖီခုံဝိုင်း",
    image:
      "https://res.cloudinary.com/lfupufmw/image/upload/fl_preserve_transparency/v1785476671/round_table_furniture_model_pfgsuy.jpg",
    model:
      "https://res.cloudinary.com/lfupufmw/image/upload/v1785476051/round_table_furniture_model_v1buym.glb",
  },
  {
    id: "frog-chair",
    title: "အလှဆင်ထိုင်ခုံ",
    image:
      "https://res.cloudinary.com/lfupufmw/image/upload/fl_preserve_transparency/v1785478120/armchair_patricia_ivwvp2.jpg",
    model:
      "https://res.cloudinary.com/lfupufmw/image/upload/v1785478120/armchair_patricia_ivwvp2.glb",
  },
  {
    id: "modern-wood-door",
    title: "ဆိုဖာထိုင်ခုံ",
    image:
      "https://res.cloudinary.com/lfupufmw/image/upload/fl_preserve_transparency/v1785479321/sofa_patricia_st8whi.jpg",
    model:
      "https://res.cloudinary.com/lfupufmw/image/upload/v1785479321/sofa_patricia_st8whi.glb",
  },
  {
    id: "modern-door",
    title: "ခေတ်ဟောင်းထိုင်ခုံ",
    image:
      "https://res.cloudinary.com/lfupufmw/image/upload/fl_preserve_transparency/v1785479780/bovenkamp_vintage_chair_1950s_lhcfkq.jpg",
    model:
      "https://res.cloudinary.com/lfupufmw/image/upload/v1785479780/bovenkamp_vintage_chair_1950s_lhcfkq.glb",
  },
  {
    id: "bed",
    title: "Leather ဆိုဖာ",
    image:
      "https://res.cloudinary.com/lfupufmw/image/upload/v1785480574/bandicam_2026-07-31_13-49-06-395_xapgey.jpg",
    model:
      "https://res.cloudinary.com/lfupufmw/image/upload/v1785480374/leather_sofa_clzwsq.glb",
  },
  {
    id: "bed-minecraft",
    title: "ကလေးများအတွက် အရောင်စုံကုတင်",
    image:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781180327/3D%20Models/image/bed_minecraft.png",
    model:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781180061/3D%20Models/bed_minecraft.glb",
  },
  {
    id: "modern-wardrobe",
    title: "ခေတ်မီအဝတ်ဗီရို",
    image:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781183501/3D%20Models/image/bed_wardrobe.png",
    model:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781180061/3D%20Models/modern_wardrobe.glb",
  },
  {
    id: "wooden-wardrobe",
    title: "သစ်သားအဝတ်ဗီရို",
    image:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781183326/3D%20Models/image/wooden_drawer.png",
    model:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781180061/3D%20Models/wooden_wardrobe.glb",
  },
  {
    id: "table-lamp",
    title: "အိပ်ခန်းစားပွဲမီးအိမ်",
    image:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781180327/3D%20Models/image/table_lamp.png",
    model:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781180061/3D%20Models/table_lamp.glb",
  },
  {
    id: "tree-lamp",
    title: "သစ်ပင်ပုံစံမီးအိမ်",
    image:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781180327/3D%20Models/image/tree_lamp.png",
    model:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781180061/3D%20Models/tree_lamp.glb",
  },
];

export const initScenePipelineModule = () => {
  const purple = 0xAD50FF

  let modelGroup
  let productPanel = null
  let xrCamera = null
  let placementReticle = null
  let placementValid = false
  let buyButtonController = null
  let activeParticleBursts = []
  const reticlePosition = new THREE.Vector3()
  const cameraGroundPosition = new THREE.Vector3()
  const measurementFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
  let updatePlacementMeasurements = () => {}
  let updateMagicParticles = () => {}
  let selectedModel = null

  // Populates a cube into an XR scene and sets the initial camera position.
  const initXrScene = ({ scene, camera, renderer }) => {
    // Enable shadows in the rednerer.
    renderer.shadowMap.enabled = true

    // Add some light to the scene
    const directionalLight = new THREE.DirectionalLight(0xffffff, 3);
    directionalLight.position.set(5, 10, 7);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    const ambientLight = new THREE.AmbientLight(0xffffff, 2);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 2);
    hemiLight.position.set(0, 10, 0);
    scene.add(hemiLight);

    modelGroup = new THREE.Group()
    modelGroup.position.set(0, 0, 0)
    scene.add(modelGroup)

    // Add a plane that can receive shadows.
    const planeGeometry = new THREE.PlaneGeometry(2000, 2000)
    planeGeometry.rotateX(-Math.PI / 2)

    const planeMaterial = new THREE.ShadowMaterial()
    planeMaterial.opacity = 0.67

    const plane = new THREE.Mesh(planeGeometry, planeMaterial)
    plane.receiveShadow = true
    scene.add(plane)

    // Ground-plane tracking reticle: this is the visual target users align with the real floor.
    const reticleGroup = new THREE.Group()
    reticleGroup.name = 'ground-placement-reticle'

    const ringGeometry = new THREE.RingGeometry(0.22, 0.29, 64)
    ringGeometry.rotateX(-Math.PI / 2)
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0x57e8ff,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const ring = new THREE.Mesh(ringGeometry, ringMaterial)
    reticleGroup.add(ring)

    const crossMaterial = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 })
    const crossGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-0.18, 0.004, 0),
      new THREE.Vector3(0.18, 0.004, 0),
      new THREE.Vector3(0, 0.004, -0.18),
      new THREE.Vector3(0, 0.004, 0.18),
    ])
    const cross = new THREE.LineSegments(crossGeometry, crossMaterial)
    reticleGroup.add(cross)

    reticleGroup.visible = false
    scene.add(reticleGroup)
    placementReticle = reticleGroup

    const particleGeometry = new THREE.SphereGeometry(0.018, 8, 8)
    const particleMaterial = new THREE.MeshBasicMaterial({
      color: 0xcaf8ff,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    scene.userData.magicParticleTemplate = { particleGeometry, particleMaterial }

    // Set the initial camera position relative to the scene we just laid out. This must be at a
    // height greater than y=0.
    camera.position.set(0, 2, 2)
  }

  // Return a camera pipeline module that adds scene elements on start.
  return {
    // Camera pipeline modules need a name. It can be whatever you want but must be unique within
    // your app.
    name: 'threejsinitscene',

    // onStart is called once when the camera feed begins. In this case, we need to wait for the
    // XR8.Threejs scene to be ready before we can access it to add content. It was created in
    // XR8.Threejs.pipelineModule()'s onStart method.
    onStart: ({ canvas }) => {
      const { scene, camera, renderer } = XR8.Threejs.xrScene()  // Get the 3js scene from XR8.Threejs
      xrCamera = camera

      initXrScene({ scene, camera, renderer })  // Add objects set the starting camera position.

      // Setup UI listeners
      const bottomMenu = document.getElementById('bottom-menu')
      const loader = new GLTFLoader()
      productPanel = createProductInfoPanel()
      window.addEventListener('ar:product-details', ({ detail }) => productPanel.open(detail))

      const createBuyButtonController = () => {
        const button = document.createElement('button')
        button.type = 'button'
        button.id = 'ar-buy-button'
        button.className = 'ar-buy-button'
        button.textContent = 'ဝယ်မည်'
        button.hidden = true
        button.setAttribute('aria-hidden', 'true')
        button.addEventListener('click', (event) => {
          event.stopPropagation()
          if (selectedModel) {
            dispatchProductDetails(selectedModel, {
              clientX: button.offsetLeft + button.offsetWidth / 2,
              clientY: button.offsetTop + button.offsetHeight / 2,
            })
          }
        })
        ;['touchstart', 'touchmove', 'touchend', 'pointerdown', 'pointerup'].forEach((eventName) => {
          button.addEventListener(eventName, (event) => event.stopPropagation(), { passive: eventName !== 'touchmove' })
        })
        document.getElementById('ar-ui').appendChild(button)

        const hide = () => {
          button.hidden = true
          button.setAttribute('aria-hidden', 'true')
          button.classList.remove('is-visible')
        }

        const show = () => {
          button.hidden = false
          button.setAttribute('aria-hidden', 'false')
          requestAnimationFrame(() => button.classList.add('is-visible'))
        }

        const updatePosition = (anchor) => {
          if (!anchor || !anchor.parent) {
            hide()
            return
          }
          const box = new THREE.Box3().setFromObject(anchor)
          const topCenter = box.getCenter(new THREE.Vector3())
          topCenter.y = box.max.y + 0.14
          topCenter.project(camera)
          const visible = topCenter.z >= -1 && topCenter.z <= 1 && topCenter.x >= -1 && topCenter.x <= 1 && topCenter.y >= -1 && topCenter.y <= 1
          if (!visible) {
            button.classList.remove('is-visible')
            return
          }
          const rect = canvas.getBoundingClientRect()
          const x = rect.left + ((topCenter.x + 1) / 2) * rect.width
          const y = rect.top + ((1 - topCenter.y) / 2) * rect.height
          button.style.left = `${x}px`
          button.style.top = `${y}px`
          show()
        }

        return { hide, updatePosition }
      }

      buyButtonController = createBuyButtonController()

      // Clear static HTML if any
      bottomMenu.innerHTML = ''

      const topRightMenu = document.getElementById('top-right-menu')
      const modelTitleLabel = document.getElementById('model-title')
      const deleteBtn = document.getElementById('delete-btn')
      const resetTransformBtn = document.getElementById('reset-transform-btn')
      const placementStatus = document.getElementById('placement-status')
      const measurementDistance = document.getElementById('measurement-distance')
      const measurementScale = document.getElementById('measurement-scale')
      const measurementSize = document.getElementById('measurement-size')
      const placementCta = document.getElementById('placement-cta')
      const placementHud = document.getElementById('placement-hud')
      const placementHudToggle = document.getElementById('placement-hud-toggle')
      const screenReticle = document.querySelector('.placement-hud__reticle')
      placementHudToggle.addEventListener('click', () => {
        const collapsed = placementHud.classList.toggle('is-collapsed')
        placementHudToggle.setAttribute('aria-expanded', String(!collapsed))
        placementHudToggle.textContent = collapsed ? '›' : '‹'
      })

      const selectModel = (model) => {
        selectedModel = model

        if (model) {
          topRightMenu.style.display = 'flex'
          modelTitleLabel.textContent = model.userData.title || 'Model'
        } else {
          topRightMenu.style.display = 'none'
          buyButtonController?.hide()
          productPanel?.close()
        }
        window.dispatchEvent(new CustomEvent('ar:model-selected', {
          detail: model
            ? {
                productId: model.userData.productId,
                metadata: getProductMetadata(model.userData.productId),
                anchor: model,
              }
            : null,
        }))
      }

      const resetSelectedModelTransform = () => {
        if (!selectedModel) {
          return
        }
        const initialTransform = selectedModel.userData.initialTransform
        if (initialTransform) {
          selectedModel.position.copy(initialTransform.position)
          selectedModel.rotation.copy(initialTransform.rotation)
          selectedModel.scale.copy(initialTransform.scale)
        } else {
          selectedModel.position.y = 0
          selectedModel.scale.set(1, 1, 1)
        }
        buyButtonController?.updatePosition(selectedModel)
      }

      resetTransformBtn.addEventListener('click', resetSelectedModelTransform)

      deleteBtn.addEventListener('click', () => {
        if (selectedModel) {
          modelGroup.remove(selectedModel)
          selectModel(null)
        }
      })

      const getProductMetadata = (productId) => products[productId]

      const getDimensionsLabel = (product) => {
        if (!product?.dimensionsCm) {
          return 'အရွယ်အစား မသတ်မှတ်ထားပါ'
        }
        const { width, depth, height } = product.dimensionsCm
        return `${width} × ${depth} × ${height} cm`
      }

      const getGroundPointAtScreenCenter = (target = new THREE.Vector3()) => {
        const raycaster = new THREE.Raycaster()
        raycaster.setFromCamera(new THREE.Vector2(0, 0), camera)
        const denominator = raycaster.ray.direction.y
        if (Math.abs(denominator) < 0.0001) {
          return null
        }
        const distance = -raycaster.ray.origin.y / denominator
        if (distance <= 0 || distance > 12) {
          return null
        }
        return target.copy(raycaster.ray.origin).addScaledVector(raycaster.ray.direction, distance)
      }

      updatePlacementMeasurements = () => {
        const groundPoint = getGroundPointAtScreenCenter(reticlePosition)
        placementValid = Boolean(groundPoint)
        if (placementReticle) {
          placementReticle.visible = placementValid
          if (placementValid) {
            placementReticle.position.copy(reticlePosition)
            placementReticle.rotation.y += 0.035
          }
        }

        cameraGroundPosition.set(camera.position.x, 0, camera.position.z)
        const distanceMetres = placementValid ? cameraGroundPosition.distanceTo(reticlePosition) : null
        measurementDistance.textContent = placementValid
          ? `${measurementFormatter.format(distanceMetres)} m`
          : 'Tracking ရှာနေသည်'
        const selectedProduct = pendingModelToLoad ? getProductMetadata(pendingModelToLoad.id) : null
        measurementScale.textContent = placementValid
          ? selectedProduct?.dimensionsCm
            ? `အရွယ်အစားမှန်: ${getDimensionsLabel(selectedProduct)}`
            : 'Catalog size မရှိသေးပါ — မူရင်း model အရွယ်ကိုသာ ပြထားသည်'
          : 'ဖုန်းကို ကြမ်းပြင်ပေါ် ဖြည်းဖြည်းချိန်ပါ'
        screenReticle.classList.toggle('is-searching', !placementValid)
        placementStatus.textContent = placementValid
          ? 'အပြာရောင် tracking point ကို နေရာချလိုသည့် ကြမ်းပြင်ပေါ် ချိန်ပြီး ထည့်မည် ကိုနှိပ်ပါ။'
          : 'Ground plane tracking ရရန် ဖုန်းကို ဘယ်/ညာ ဖြည်းဖြည်းရွှေ့ပါ။'
        if (addBtn) {
          addBtn.disabled = !placementValid || !pendingModelToLoad
        }
      }

      const loadModel = (item) => {
        loader.load(item.model, (gltf) => {
          const instanceGroup = new THREE.Group()
          const model = gltf.scene.clone()
          const product = getProductMetadata(item.id)

          // Scale each GLB bounding-box axis to the catalogued physical dimensions in metres.
          // 8th Wall/Three.js world units are metres, so the placed object now matches product info.
          const box = new THREE.Box3().setFromObject(model)
          const size = box.getSize(new THREE.Vector3())
          if (product?.dimensionsCm && size.x > 0 && size.y > 0 && size.z > 0) {
            const { width, depth, height } = product.dimensionsCm
            model.scale.set((width / 100) / size.x, (height / 100) / size.y, (depth / 100) / size.z)
          } else {
            // Explicit fallback for assets without usable product dimensions.
            const maxDim = Math.max(size.x, size.y, size.z)
            if (maxDim > 0 && maxDim !== 1) {
              const scale = 1 / maxDim
              model.scale.set(scale, scale, scale)
            }
          }

          // Recompute box after scaling
          box.setFromObject(model)
          const center = box.getCenter(new THREE.Vector3())

          // Center the model's visual bounding box inside the instanceGroup
          model.position.x = -center.x
          model.position.y = -box.min.y // place bottom at Y=0
          model.position.z = -center.z

          model.traverse((node) => {
            if (node.isMesh) {
              node.castShadow = true
              node.receiveShadow = true

              // Clone material per instance so each placed model can render independently.
              if (node.material) {
                node.material = node.material.clone()
              }
            }
          })

          instanceGroup.userData.productId = item.id
          instanceGroup.userData.title = product?.nameMM || item.title
          instanceGroup.userData.realWorldDimensionsCm = product?.dimensionsCm || null
          instanceGroup.add(model)

          // Place exactly at the active ground-plane tracking point. The 8th Wall world scale
          // is metres, and the model was already scaled from catalogued physical dimensions.
          const spawnPosition = placementValid
            ? reticlePosition.clone()
            : getGroundPointAtScreenCenter(new THREE.Vector3()) || new THREE.Vector3(0, 0, -3)
          spawnPosition.y = 0

          instanceGroup.position.copy(spawnPosition)

          // Make the object face the user (camera)
          instanceGroup.lookAt(new THREE.Vector3(camera.position.x, 0, camera.position.z))
          instanceGroup.userData.initialTransform = {
            position: instanceGroup.position.clone(),
            rotation: instanceGroup.rotation.clone(),
            scale: instanceGroup.scale.clone(),
          }

          modelGroup.add(instanceGroup)
          selectModel(instanceGroup)
          playMagicParticleEffect(instanceGroup)
          buyButtonController?.updatePosition(instanceGroup)
        }, undefined, (error) => {
          console.error('Error loading model:', error)
        })
      }

      let pendingModelToLoad = null
      const addMenu = document.getElementById('add-menu')
      const addBtn = document.getElementById('add-btn')

      addBtn.addEventListener('click', () => {
        if (pendingModelToLoad) {
          loadModel(pendingModelToLoad)

          // Reset add menu state after adding
          addMenu.style.display = 'none'
          document.querySelectorAll('.menu-item').forEach(m => {
            m.classList.remove('ring', 'ring-primary', 'ring-8')
          })
          pendingModelToLoad = null
          measurementSize.textContent = 'ပစ္စည်းရွေးပါ'
          placementCta.textContent = 'အောက်က catalog မှ model ရွေးပါ'
          updatePlacementMeasurements()
        }
      })

      modelsCatalog.forEach((item, index) => {
        const img = document.createElement('img')
        img.src = item.image
        img.className = 'menu-item size-20 object-cover rounded-box cursor-pointer bg-base-100 transition-all hover:scale-105 active:scale-95'

        img.addEventListener('click', () => {
          // Update active styling
          document.querySelectorAll('.menu-item').forEach(m => {
            m.classList.remove('ring', 'ring-primary', 'ring-8')
          })
          img.classList.add('ring', 'ring-primary', 'ring-8')

          pendingModelToLoad = item
          addMenu.style.display = 'flex'
          const product = products[item.id]
          addBtn.textContent = `Tracking Point တွင် ထည့်မည် - ${product?.nameMM || item.title}`
          measurementSize.textContent = getDimensionsLabel(product)
          placementCta.textContent = 'Tracking point ကို ချိန်ပြီး button တစ်ချက်နှိပ်ပါ'
          updatePlacementMeasurements()
        })

        bottomMenu.appendChild(img)
      })

      let touchState = 0
      let lastTouch1 = null
      let lastTouch2 = null
      let touchMoved = false
      let touchStartPoint = null
      let dragGroundOffset = null
      const dragGroundPoint = new THREE.Vector3()
      const tapMovementThreshold = 10

      const getAngle = (t1, t2) => {
        return Math.atan2(t2.clientY - t1.clientY, t2.clientX - t1.clientX)
      }

      const playMagicParticleEffect = (model) => {
        if (!model || !scene.userData.magicParticleTemplate) {
          return
        }
        const { particleGeometry, particleMaterial } = scene.userData.magicParticleTemplate
        const box = new THREE.Box3().setFromObject(model)
        const center = box.getCenter(new THREE.Vector3())
        const radius = Math.max(0.18, box.getSize(new THREE.Vector3()).length() * 0.18)
        const burst = new THREE.Group()
        burst.name = 'magic-touch-particles'
        burst.position.copy(center)

        const particles = Array.from({ length: 34 }, () => {
          const particle = new THREE.Mesh(particleGeometry, particleMaterial.clone())
          const direction = new THREE.Vector3(
            THREE.MathUtils.randFloatSpread(1),
            THREE.MathUtils.randFloat(0.2, 1.25),
            THREE.MathUtils.randFloatSpread(1),
          ).normalize()
          particle.position.copy(direction).multiplyScalar(THREE.MathUtils.randFloat(0.03, radius * 0.35))
          particle.userData.velocity = direction.multiplyScalar(THREE.MathUtils.randFloat(0.006, 0.022))
          particle.userData.spin = THREE.MathUtils.randFloat(0.025, 0.08)
          burst.add(particle)
          return particle
        })

        scene.add(burst)
        activeParticleBursts.push({ burst, particles, startedAt: performance.now(), duration: 900 })
      }

      updateMagicParticles = () => {
        const now = performance.now()
        activeParticleBursts = activeParticleBursts.filter(({ burst, particles, startedAt, duration }) => {
          const progress = Math.min(1, (now - startedAt) / duration)
          particles.forEach((particle) => {
            particle.position.add(particle.userData.velocity)
            particle.rotation.y += particle.userData.spin
            particle.scale.setScalar(1 + progress * 2.2)
            particle.material.opacity = 0.95 * (1 - progress)
          })
          if (progress >= 1) {
            burst.parent?.remove(burst)
            particles.forEach((particle) => particle.material.dispose())
            return false
          }
          return true
        })
      }

      const getModelAtPoint = (touch) => {
        const rect = canvas.getBoundingClientRect()
        const x = ((touch.clientX - rect.left) / rect.width) * 2 - 1
        const y = -((touch.clientY - rect.top) / rect.height) * 2 + 1

        const raycaster = new THREE.Raycaster()
        raycaster.setFromCamera(new THREE.Vector2(x, y), camera)

        const intersects = raycaster.intersectObjects(modelGroup.children, true)
        if (intersects.length === 0) {
          return null
        }

        let object = intersects[0].object
        while (object.parent && object.parent !== modelGroup) {
          object = object.parent
        }
        return object
      }

      const getGroundPointAtTouch = (touch, target = new THREE.Vector3()) => {
        const rect = canvas.getBoundingClientRect()
        const x = ((touch.clientX - rect.left) / rect.width) * 2 - 1
        const y = -((touch.clientY - rect.top) / rect.height) * 2 + 1
        const raycaster = new THREE.Raycaster()
        raycaster.setFromCamera(new THREE.Vector2(x, y), camera)
        const denominator = raycaster.ray.direction.y
        if (Math.abs(denominator) < 0.0001) {
          return null
        }
        const distance = -raycaster.ray.origin.y / denominator
        if (distance <= 0 || distance > 20) {
          return null
        }
        return target.copy(raycaster.ray.origin).addScaledVector(raycaster.ray.direction, distance)
      }

      const dispatchProductDetails = (model, touch) => {
        const productId = model?.userData.productId
        const metadata = productId ? getProductMetadata(productId) : null
        if (!productId || !metadata) {
          return
        }

        const worldPosition = new THREE.Vector3()
        model.getWorldPosition(worldPosition)
        worldPosition.project(camera)
        const rect = canvas.getBoundingClientRect()
        const screenPosition = {
          x: rect.left + ((worldPosition.x + 1) / 2) * rect.width,
          y: rect.top + ((1 - worldPosition.y) / 2) * rect.height,
        }

        window.dispatchEvent(new CustomEvent('ar:product-details', {
          detail: {
            productId,
            metadata,
            anchor: model,
            screenPosition,
            clientPosition: {
              x: touch.clientX,
              y: touch.clientY,
            },
          },
        }))
      }

      canvas.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
          touchState = 1
          lastTouch1 = e.touches[0]
          touchStartPoint = {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY,
          }
          dragGroundOffset = selectedModel && getModelAtPoint(lastTouch1) === selectedModel
            ? selectedModel.position.clone().sub(getGroundPointAtTouch(lastTouch1, dragGroundPoint) || selectedModel.position)
            : null
          touchMoved = false
          const touchedModel = getModelAtPoint(lastTouch1)
          if (touchedModel) {
            selectModel(touchedModel)
            const groundPoint = getGroundPointAtTouch(lastTouch1, dragGroundPoint)
            dragGroundOffset = groundPoint ? touchedModel.position.clone().sub(groundPoint) : null
            buyButtonController?.updatePosition(touchedModel)
          } else {
            dragGroundOffset = null
          }
        } else if (e.touches.length === 2) {
          touchState = 2
          lastTouch1 = e.touches[0]
          lastTouch2 = e.touches[1]
          touchStartPoint = null
          dragGroundOffset = null
          touchMoved = true
        }
      }, { passive: false })

      canvas.addEventListener('touchmove', (e) => {
        e.preventDefault()
        if (touchState === 1 && e.touches.length === 1) {
          // Pan (Translate)
          const touch = e.touches[0]
          const dx = touch.clientX - lastTouch1.clientX
          const dy = touch.clientY - lastTouch1.clientY
          if (!touchStartPoint) {
            touchStartPoint = {
              x: touch.clientX,
              y: touch.clientY,
            }
            lastTouch1 = touch
            return
          }
          const totalDx = touch.clientX - touchStartPoint.x
          const totalDy = touch.clientY - touchStartPoint.y
          if (Math.hypot(totalDx, totalDy) > tapMovementThreshold) {
            touchMoved = true
          }

          // Move selected model by following the real floor point under the user's finger.
          if (selectedModel && touchMoved) {
            const groundPoint = getGroundPointAtTouch(touch, dragGroundPoint)
            if (groundPoint && dragGroundOffset) {
              selectedModel.position.copy(groundPoint.add(dragGroundOffset))
            } else {
              const dragScale = Math.max(0.0025, Math.min(0.008, camera.position.y * 0.003))
              selectedModel.position.x += dx * dragScale
              selectedModel.position.z += dy * dragScale
            }
            selectedModel.position.y = 0
            buyButtonController?.updatePosition(selectedModel)
          }

          lastTouch1 = touch
        } else if (touchState === 2 && e.touches.length === 2) {
          // Two-finger rotate; scale stays locked to the product's real-world dimensions.
          const t1 = e.touches[0]
          const t2 = e.touches[1]

          const angle = getAngle(t1, t2)
          const lastAngle = getAngle(lastTouch1, lastTouch2)

          if (selectedModel) {
            // Two-finger gesture rotates only. Scaling is locked to catalogued real-world size.
            const angleDiff = angle - lastAngle
            selectedModel.rotation.y -= angleDiff
            buyButtonController?.updatePosition(selectedModel)
          }

          lastTouch1 = t1
          lastTouch2 = t2
        }
      }, { passive: false })

      canvas.addEventListener('touchend', (e) => {
        if (touchState === 1 && !touchMoved && e.touches.length === 0 && lastTouch1) {
          // A tap on any object immediately selects it and shows the attached buy button.
          const tappedModel = getModelAtPoint(lastTouch1)
          if (tappedModel) {
            selectModel(tappedModel)
            buyButtonController?.updatePosition(tappedModel)
          } else {
            selectModel(null)
          }
        }

        if (e.touches.length === 0) {
          touchState = 0
          touchStartPoint = null
          dragGroundOffset = null
        } else if (e.touches.length === 1) {
          touchState = 1
          lastTouch1 = e.touches[0]
          touchStartPoint = {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY,
          }
        }
      })

      updatePlacementMeasurements()

      // Sync the xr controller's 6DoF position and camera paremeters with our scene.
      XR8.XrController.updateCameraProjectionMatrix(
        { origin: camera.position, facing: camera.quaternion }
      )
    },
    onUpdate: () => {
      updatePlacementMeasurements()
      updateMagicParticles()
      buyButtonController?.updatePosition(selectedModel)
      if (!productPanel?.isOpen() || !xrCamera) {
        return
      }
      const anchor = productPanel.getAnchor()
      if (!anchor || !anchor.parent) {
        productPanel.updatePosition(null, false)
        return
      }

      const anchorPosition = new THREE.Vector3()
      anchor.getWorldPosition(anchorPosition)
      anchorPosition.project(xrCamera)
      const visible = anchorPosition.z >= -1
        && anchorPosition.z <= 1
        && anchorPosition.x >= -1
        && anchorPosition.x <= 1
        && anchorPosition.y >= -1
        && anchorPosition.y <= 1
      const canvas = document.getElementById('camerafeed')
      const rect = canvas.getBoundingClientRect()
      const screenPosition = {
        x: rect.left + ((anchorPosition.x + 1) / 2) * rect.width,
        y: rect.top + ((1 - anchorPosition.y) / 2) * rect.height,
      }
      productPanel.updatePosition(screenPosition, visible)
    },
  }
}

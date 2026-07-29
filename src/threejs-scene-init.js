// Define an 8th Wall XR Camera Pipeline Module that adds a cube to a threejs scene on startup.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import products from './data/products';
import { createProductInfoPanel } from './product-info-panel';

const modelsCatalog = [
  {
    id: "marble-coffee-table",
    title: "ကျောက်ပြားကော်ဖီစားပွဲ",
    image:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781181257/3D%20Models/image/wood_table.png",
    model:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781181179/3D%20Models/wood_table.glb",
  },
  {
    id: "white-table",
    title: "အဖြူရောင်ကော်ဖီစားပွဲ",
    image:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781173883/3D%20Models/image/marble-coffeetable.png",
    model:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781173756/3D%20Models/marble_coffee_table.glb",
  },
  {
    id: "green-chair",
    title: "အစိမ်းရောင်သစ်သားထိုင်ခုံ",
    image:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781180327/3D%20Models/image/Wood_Chair.png",
    model:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781180061/3D%20Models/wood_chair.glb",
  },
  {
    id: "frog-chair",
    title: "ဖားပုံစံအလှဆင်ထိုင်ခုံ",
    image:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781180327/3D%20Models/image/frog_chair.png",
    model:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781180061/3D%20Models/frog_chair.glb",
  },
  {
    id: "modern-wood-door",
    title: "ခေတ်မီသစ်သားတံခါး",
    image:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781180327/3D%20Models/image/modern_wood_door.png",
    model:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781180061/3D%20Models/modern_wood_door.glb",
  },
  {
    id: "modern-door",
    title: "ခေတ်မီအဖြူရောင်တံခါး",
    image:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781180327/3D%20Models/image/modern_door.png",
    model:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781180061/3D%20Models/modern_door.glb",
  },
  {
    id: "bed",
    title: "သစ်သားကုတင်",
    image:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781180327/3D%20Models/image/bed.png",
    model:
      "https://res.cloudinary.com/dv6fgxnug/image/upload/v1781180061/3D%20Models/bed.glb",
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

      // Clear static HTML if any
      bottomMenu.innerHTML = ''

      const topRightMenu = document.getElementById('top-right-menu')
      const modelTitleLabel = document.getElementById('model-title')
      const deleteBtn = document.getElementById('delete-btn')
      let selectedModel = null

      const selectModel = (model) => {
        // Remove highlight from previously selected model
        if (selectedModel) {
          selectedModel.traverse((node) => {
            if (node.isMesh && node.material && node.userData.originalEmissive !== undefined) {
              node.material.emissive.setHex(node.userData.originalEmissive)
            }
          })
        }

        selectedModel = model

        if (model) {
          topRightMenu.style.display = 'flex'
          modelTitleLabel.textContent = model.userData.title || 'Model'
          // Add highlight overlay (Contrasting Blue)
          model.traverse((node) => {
            if (node.isMesh && node.material) {
              node.material.emissive.setHex(0x0088ff) // High contrast blue
            }
          })
        } else {
          topRightMenu.style.display = 'none'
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

      deleteBtn.addEventListener('click', () => {
        if (selectedModel) {
          modelGroup.remove(selectedModel)
          selectModel(null)
        }
      })

      const getProductMetadata = (productId) => products[productId]

      const loadModel = (item) => {
        loader.load(item.model, (gltf) => {
          const instanceGroup = new THREE.Group()
          const model = gltf.scene.clone()
          const product = getProductMetadata(item.id)

          // Scale to the catalogued physical dimensions in metres.
          const box = new THREE.Box3().setFromObject(model)
          const size = box.getSize(new THREE.Vector3())
          if (product?.dimensionsCm && size.x > 0 && size.y > 0 && size.z > 0) {
            const { height } = product.dimensionsCm
            // Height is the least ambiguous axis; uniform scale preserves proportions
            // because width/depth axis mapping varies between GLB assets.
            const factor = (height / 100) / size.y
            model.scale.set(factor, factor, factor)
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

              // Clone material so we can highlight instances independently
              if (node.material) {
                node.material = node.material.clone()
                if (node.material.emissive) {
                  node.userData.originalEmissive = node.material.emissive.getHex()
                } else {
                  node.userData.originalEmissive = 0x000000
                }
              }
            }
          })

          instanceGroup.userData.productId = item.id
          instanceGroup.userData.title = product?.nameMM || item.title
          instanceGroup.add(model)

          // Spawn 3.0 meters in front of the current camera position
          const spawnDistance = 3.0
          const cameraDirection = new THREE.Vector3()
          camera.getWorldDirection(cameraDirection)
          cameraDirection.y = 0 // Keep horizontal

          if (cameraDirection.lengthSq() > 0.0001) {
            cameraDirection.normalize()
          } else {
            cameraDirection.set(0, 0, -1)
          }

          const spawnPosition = camera.position.clone().add(cameraDirection.multiplyScalar(spawnDistance))
          spawnPosition.y = 0 // Ensure it's on the ground

          instanceGroup.position.copy(spawnPosition)

          // Make the object face the user (camera)
          instanceGroup.lookAt(new THREE.Vector3(camera.position.x, 0, camera.position.z))

          modelGroup.add(instanceGroup)
          selectModel(instanceGroup)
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
          addBtn.textContent = `ထည့်မည် - ${products[item.id]?.nameMM || item.title}`
        })

        bottomMenu.appendChild(img)
      })

      let touchState = 0
      let lastTouch1 = null
      let lastTouch2 = null
      let touchMoved = false
      let touchStartPoint = null
      let lastTap = null
      const tapMovementThreshold = 10
      const doubleTapWindowMs = 280

      const getDistance = (t1, t2) => {
        return Math.sqrt(Math.pow(t1.clientX - t2.clientX, 2) + Math.pow(t1.clientY - t2.clientY, 2))
      }

      const getAngle = (t1, t2) => {
        return Math.atan2(t2.clientY - t1.clientY, t2.clientX - t1.clientX)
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
          touchMoved = false
        } else if (e.touches.length === 2) {
          touchState = 2
          lastTouch1 = e.touches[0]
          lastTouch2 = e.touches[1]
          touchStartPoint = null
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

          // Translate selected model (basic pixel to world unit mapping)
          if (selectedModel && touchMoved) {
            selectedModel.position.x += dx * 0.005
            selectedModel.position.z += dy * 0.005
          }

          lastTouch1 = touch
        } else if (touchState === 2 && e.touches.length === 2) {
          // Pinch & Rotate
          const t1 = e.touches[0]
          const t2 = e.touches[1]

          const dist = getDistance(t1, t2)
          const angle = getAngle(t1, t2)

          const lastDist = getDistance(lastTouch1, lastTouch2)
          const lastAngle = getAngle(lastTouch1, lastTouch2)

          if (selectedModel) {
            // Scale
            const scaleDiff = dist / lastDist
            selectedModel.scale.multiplyScalar(scaleDiff)

            // Rotate
            const angleDiff = angle - lastAngle
            selectedModel.rotation.y -= angleDiff
          }

          lastTouch1 = t1
          lastTouch2 = t2
        }
      }, { passive: false })

      canvas.addEventListener('touchend', (e) => {
        if (touchState === 1 && !touchMoved && e.touches.length === 0 && lastTouch1) {
          // Tap! Raycast to select model
          const tappedModel = getModelAtPoint(lastTouch1)
          if (tappedModel) {
            selectModel(tappedModel)

            const now = Date.now()
            const isDoubleTap = lastTap
              && now - lastTap.time <= doubleTapWindowMs
              && lastTap.model === tappedModel
            if (isDoubleTap) {
              dispatchProductDetails(tappedModel, lastTouch1)
              lastTap = null
            } else {
              lastTap = { model: tappedModel, time: now }
            }
          } else {
            selectModel(null)
            lastTap = null
          }
        }

        if (e.touches.length === 0) {
          touchState = 0
          touchStartPoint = null
        } else if (e.touches.length === 1) {
          touchState = 1
          lastTouch1 = e.touches[0]
          touchStartPoint = {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY,
          }
        }
      })

      // Sync the xr controller's 6DoF position and camera paremeters with our scene.
      XR8.XrController.updateCameraProjectionMatrix(
        { origin: camera.position, facing: camera.quaternion }
      )
    },
    onUpdate: () => {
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

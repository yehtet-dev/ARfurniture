// app.js is the main entry point for your three.js 8th Wall app.

import { initScenePipelineModule } from './threejs-scene-init'
import { createCaptureControls } from './ar-capture'
import { createCapturePreview } from './ar-preview'
import * as THREE from 'three';

window.THREE = THREE

const startAR = () => {
  document.getElementById('home-screen').style.display = 'none';
  document.getElementById('ar-ui').style.display = 'block';

  const onxrloaded = () => {
    XR8.addCameraPipelineModules([  // Add camera pipeline modules.
      // Existing pipeline modules.
      XR8.GlTextureRenderer.pipelineModule(),      // Draws the camera feed.
      XR8.Threejs.pipelineModule(),                // Creates a ThreeJS AR Scene.
      XR8.XrController.pipelineModule(),           // Enables SLAM tracking.
      XR8.CanvasScreenshot.pipelineModule(),       // Enables still-image capture.
      XR8.MediaRecorder.pipelineModule(),          // Enables video capture.
      LandingPage.pipelineModule(),         // Detects unsupported browsers and gives hints.
      XRExtras.FullWindowCanvas.pipelineModule(),  // Modifies the canvas to fill the window.
      XRExtras.Loading.pipelineModule(),           // Manages the loading screen on startup.
      XRExtras.RuntimeError.pipelineModule(),      // Shows an error image on runtime error.
      // Custom pipeline modules.
      initScenePipelineModule(),  // Sets up the threejs camera and scene content.
    ])

    const canvas = document.getElementById('camerafeed')
    createCaptureControls()
    createCapturePreview()
    // Open the camera and start running the camera run loop.
    XR8.run({ canvas })
  }

  window.XR8 ? onxrloaded() : window.addEventListener('xrloaded', onxrloaded)
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('btn-start-ar').addEventListener('click', startAR)
  
  document.getElementById('btn-tutorial').addEventListener('click', () => {
    document.getElementById('home-screen').style.display = 'none';
    document.getElementById('tutorial-screen').style.display = 'flex';
  })

  document.getElementById('btn-back-home').addEventListener('click', () => {
    document.getElementById('tutorial-screen').style.display = 'none';
    document.getElementById('home-screen').style.display = 'flex';
  })

  document.getElementById('btn-back-ar').addEventListener('click', () => {
    // Reloading is the cleanest way to completely exit an active 8th Wall XR session
    window.location.reload();
  })

  // Render tutorial steps
  const steps = [
    { title: 'မျက်နှာပြင်စစ်ဆေးခြင်း', detail: 'ကြမ်းပြင် သို့မဟုတ် စားပွဲကဲ့သို့ ပြန့်ပြူးသောမျက်နှာပြင်ကို ကင်မရာဖြင့်ချိန်ပြီး နေရာချရန် အမှတ်အသားပေါ်လာသည်အထိ ဖုန်းကို ဖြည်းဖြည်းရွှေ့ပါ။' },
    { title: 'မော်ဒယ်ရွေးချယ်ခြင်း', detail: 'အောက်ဘက်မီနူးမှ ပြသလိုသော ပရိဘောဂမော်ဒယ်ကို ရွေးချယ်ပါ။' },
    { title: 'မော်ဒယ်ထည့်ခြင်း', detail: 'ရွေးချယ်ထားသော မော်ဒယ်ကို အခန်းထဲတွင် ထည့်ရန် “ထည့်မည်” ခလုတ်ကို နှိပ်ပါ။' },
    { title: 'နေရာချိန်ညှိခြင်း', detail: 'လက်တစ်ချောင်းဖြင့် မော်ဒယ်ကို ရွှေ့နိုင်ပြီး လက်နှစ်ချောင်းဖြင့် လှည့်ခြင်းနှင့် အရွယ်အစားချိန်ညှိခြင်း ပြုလုပ်နိုင်ပါသည်။' },
    { title: 'မော်ဒယ်ဖျက်ခြင်း', detail: 'အခန်းထဲရှိ မော်ဒယ်ကို နှိပ်ရွေးချယ်ပြီး ညာဘက်အပေါ်ထောင့်ရှိ “ဖျက်မည်” ခလုတ်ကို နှိပ်ပါ။' }
  ];

  const tutorialList = document.getElementById('tutorial-list');
  steps.forEach((step, index) => {
    const item = document.createElement('div');
    item.className = 'card bg-base-100 shadow-sm mb-4 border border-base-300';
    item.innerHTML = `
      <div class="card-body p-4">
        <h3 class="card-title text-primary"><span class="badge badge-primary mr-2">${index + 1}</span> ${step.title}</h3>
        <p class="text-sm opacity-80 mt-2">${step.detail}</p>
      </div>
    `;
    tutorialList.appendChild(item);
  });
});

@props([
    'statePath' => 'message',
    'gifUrl' => null,
])

@php
    $gifUrl ??= asset('storage/images/activity-feed.gif');
@endphp

<div
    x-data="{ message: @entangle($statePath) }"
    class="flex justify-center my-8"
>
    <div class="phoneContainer">
        <div class="screen relative overflow-hidden bg-white dark:bg-gray-900 transition-colors duration-300">

            <div class="camera"></div>

            <div class="flex items-center justify-between px-3 py-2 border-b border-[#159d9b]/30 bg-[#159d9b]/10 dark:bg-[#159d9b]/20">
                <div class="flex items-center gap-2">
                    <img src="{{ $gifUrl }}" alt="Boomiro Logo" class="w-6 h-6 rounded-full">
                    <span class="text-xs font-semibold text-[#159d9b] dark:text-[#53c4ba]">بومیرو</span>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-[#159d9b] dark:text-[#53c4ba]" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M2 5a2 2 0 012-2h1.5a.5.5 0 010 1H4a1 1 0 00-1 1v10a1 1 0 001 1h12a1 1 0 001-1V5a1 1 0 00-1-1h-.5a.5.5 0 010-1H16a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V5z" />
                    <path d="M10 4a.5.5 0 01.5.5V9h3.5a.5.5 0 010 1H10a.5.5 0 01-.5-.5V4.5A.5.5 0 0110 4z" />
                </svg>
            </div>

            <div class="absolute inset-0 flex flex-col justify-end px-3 pb-5 pt-12">

                <template x-if="!message">
                    <div class="text-center text-gray-400 dark:text-gray-500 text-xs italic mt-20">
                        هیچ پیامی برای نمایش وجود ندارد
                    </div>
                </template>

                <template x-if="message">
                    <div class="w-full flex justify-end">
                        <div
                            class="relative max-w-[95%] max-h-[250px] overflow-auto bg-[#159d9b] text-white dark:bg-[#159d9b]/80 rounded-2xl rounded-br-none px-3 py-2 text-xs leading-5 shadow-md"
                            style="word-break: break-word;"
                        >
                            <p x-text="message"></p>
                            <span class="absolute -bottom-1 right-2 w-2 h-2 bg-[#159d9b] dark:bg-[#159d9b]/80 rotate-45 rounded-sm"></span>
                        </div>
                    </div>
                </template>
            </div>
        </div>
    </div>
</div>

<style>
.phoneContainer {
  width: 185px;
  height: 350px;
  background-color: black;
  border-radius: 20px;
  position: relative;
  box-shadow: 0 0 20px rgba(0,0,0,0.3);
}

.screen {
  width: 180px;
  height: 340px;
  border-radius: 20px;
  position: absolute;
  top: 4px;
  bottom: 2px;
  right: 2px;
  left: 2px;
  overflow: hidden;
  box-sizing: border-box;
}

.camera {
  width: 80px;
  background-color: black;
  position: absolute;
  height: 20px;
  top: 4%;
  right: 50%;
  transform: translate(50%, -50%);
  border-radius: 25px;
  transition: 0.3s;
  animation: callTransition 1.9s alternate infinite ease;
}

@keyframes callTransition {
  15% { width: 40px; }
  95% { width: 95px; background-color: #159d9b; }
}

.camera:before {
  content: "";
  width: 15px;
  height: 15px;
  background-color: #0b5956;
  position: absolute;
  border-radius: 50%;
  left: 5px;
  top: 2px;
}

.camera:after {
  content: "";
  width: 5px;
  height: 5px;
  background-color: #53c4ba;
  position: absolute;
  border-radius: 50%;
  right: 5px;
  top: 6px;
}
</style>

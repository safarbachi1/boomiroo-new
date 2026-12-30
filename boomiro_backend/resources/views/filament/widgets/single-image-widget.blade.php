<div class="p-4 rounded-3xl overflow-hidden bg-white shadow-lg dark:bg-gray-800">
    <div style="text-align: center; position: relative;">
        <div style="position: absolute; top: 15px; right: 15px; background: linear-gradient(135deg, #0D9488, #06B6D4, #059669); padding: 12px; border-radius: 12px; box-shadow: 0 10px 25px -5px rgba(13, 148, 136, 0.5); color: white; font-weight: bold; font-family: 'YekanBakhFaNumRegular', Tahoma, sans-serif; direction: rtl; backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.2);">
            <div style="font-size: 1.2em;">بومیرو - مرجع اقامتگاه های بومی ایران</div>
            <div style="direction: rtl; font-size: 0.9em; margin-top: 5px;">
                {{ \Ariaieboy\Jalali\Jalali::forge(now())->format('%A، %d %B %Y') }}
            </div>
            <div style="font-size: 0.9em; margin-top: 5px; direction: rtl;">
                ساعت: {{ \Ariaieboy\Jalali\Jalali::forge(\Carbon\Carbon::now()->setTimezone('Asia/Tehran'))->format('H:i:s') }}
            </div>
        </div>
        <img 
            src="{{ asset('dashboard.png') }}" 
            alt="بومیرو" 
            style="width: 100%; height: 800px; object-fit: cover; border-radius: 16px; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04);"
        >
    </div>
</div> 
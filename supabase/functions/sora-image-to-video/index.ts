import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CreateTaskRequest {
  imageUrl: string;
  prompt: string;
  aspectRatio?: 'portrait' | 'landscape';
  nFrames?: '10' | '15';
  removeWatermark?: boolean;
}

interface CreateTaskResponse {
  code: number;
  msg: string;
  data: {
    taskId: string;
  };
}

interface QueryTaskResponse {
  code: number;
  msg: string;
  data: {
    taskId: string;
    model: string;
    state: 'waiting' | 'success' | 'fail';
    resultJson: string | null;
    failCode: string | null;
    failMsg: string | null;
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageUrl, prompt, aspectRatio = 'landscape', nFrames = '10', removeWatermark = true } = await req.json() as CreateTaskRequest;
    
    console.log('Received request:', { imageUrl, prompt, aspectRatio, nFrames });

    const KIE_AI_API_KEY = Deno.env.get('KIE_AI_API_KEY');
    if (!KIE_AI_API_KEY) {
      throw new Error('KIE_AI_API_KEY is not configured');
    }

    // Step 1: Create the task
    console.log('Creating Sora 2 task...');
    const createTaskResponse = await fetch('https://api.kie.ai/api/v1/jobs/createTask', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${KIE_AI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'sora-2-image-to-video',
        input: {
          prompt,
          image_urls: [imageUrl],
          aspect_ratio: aspectRatio,
          n_frames: nFrames,
          remove_watermark: removeWatermark,
        },
      }),
    });

    if (!createTaskResponse.ok) {
      const errorText = await createTaskResponse.text();
      console.error('Create task error:', createTaskResponse.status, errorText);
      throw new Error(`Failed to create task: ${createTaskResponse.status} - ${errorText}`);
    }

    const createTaskData = await createTaskResponse.json() as CreateTaskResponse;
    console.log('Task created:', createTaskData);

    if (createTaskData.code !== 200) {
      throw new Error(`Task creation failed: ${createTaskData.msg}`);
    }

    const taskId = createTaskData.data.taskId;

    // Step 2: Poll for task completion with shorter timeout
    console.log('Polling for task completion...');
    let attempts = 0;
    const maxAttempts = 20; // 100 seconds total (20 * 5 seconds) - within edge function timeout
    
    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds between polls
      
      const queryResponse = await fetch(`https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${taskId}`, {
        headers: {
          'Authorization': `Bearer ${KIE_AI_API_KEY}`,
        },
      });

      if (!queryResponse.ok) {
        console.error('Query task error:', queryResponse.status);
        continue;
      }

      const queryData = await queryResponse.json() as QueryTaskResponse;
      console.log(`Poll attempt ${attempts + 1}:`, queryData.data.state);

      if (queryData.data.state === 'success') {
        const resultJson = JSON.parse(queryData.data.resultJson || '{}');
        console.log('Task completed successfully:', resultJson);
        
        return new Response(
          JSON.stringify({ 
            success: true, 
            videoUrl: resultJson.resultUrls?.[0],
            taskId 
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (queryData.data.state === 'fail') {
        console.error('Task failed:', queryData.data.failMsg);
        throw new Error(queryData.data.failMsg || 'Task failed');
      }

      attempts++;
    }

    // Task is still processing - return taskId for client-side polling
    console.log('Task still processing after 100 seconds, returning taskId for client polling');
    return new Response(
      JSON.stringify({ 
        success: false,
        pending: true,
        taskId,
        message: 'Video generation is taking longer than expected. Please check back in a few minutes.'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in sora-image-to-video function:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error instanceof Error ? error.message : 'An unexpected error occurred' 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

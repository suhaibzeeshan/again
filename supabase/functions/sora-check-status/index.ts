import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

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
    const { taskId } = await req.json();
    
    console.log('Checking status for taskId:', taskId);

    const KIE_AI_API_KEY = Deno.env.get('KIE_AI_API_KEY');
    if (!KIE_AI_API_KEY) {
      throw new Error('KIE_AI_API_KEY is not configured');
    }

    const queryResponse = await fetch(`https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${taskId}`, {
      headers: {
        'Authorization': `Bearer ${KIE_AI_API_KEY}`,
      },
    });

    if (!queryResponse.ok) {
      const errorText = await queryResponse.text();
      console.error('Query task error:', queryResponse.status, errorText);
      throw new Error(`Failed to query task: ${queryResponse.status} - ${errorText}`);
    }

    const queryData = await queryResponse.json() as QueryTaskResponse;
    console.log('Task status:', queryData.data.state);

    if (queryData.data.state === 'success') {
      const resultJson = JSON.parse(queryData.data.resultJson || '{}');
      console.log('Task completed successfully:', resultJson);
      
      return new Response(
        JSON.stringify({ 
          success: true, 
          state: 'success',
          videoUrl: resultJson.resultUrls?.[0],
          taskId 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (queryData.data.state === 'fail') {
      console.error('Task failed:', queryData.data.failMsg);
      return new Response(
        JSON.stringify({ 
          success: false, 
          state: 'fail',
          error: queryData.data.failMsg || 'Task failed',
          taskId 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Still waiting
    return new Response(
      JSON.stringify({ 
        success: false, 
        state: 'waiting',
        taskId 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in sora-check-status function:', error);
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

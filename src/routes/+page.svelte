<script  lang="ts">
    import ForkMe from "../component/ForkMe.svelte"
	import RobohashAnimatedSvg from "$lib/RobohashAnimatedSvg.svelte";

    let robot1: RobohashAnimatedSvg;
    let any_text: string;

    let indexed_robots: Array<RobohashAnimatedSvg> = [];
    let small_robots: Array<RobohashAnimatedSvg> = [];
</script>
<ForkMe repo="mbracher/robohash-animated-svg-svelte" />

<h1>Welcome to Robohash-animated-svg-svelte</h1>

<RobohashAnimatedSvg bind:this={robot1} width={500} height={500} value={any_text}/>

<p>
<!-- TODO: enable/disable the right button depending on the state of the animation -->
<button on:click={() => robot1.start()}>start animation</button>
<button on:click={() => robot1.stop()}>stop animation</button>
</p>

<p>
    <textarea bind:value={any_text} placeholder="Enter any text to change the robot"></textarea>
</p>

<div>
    {#each Array(10) as _, i}
        <div on:click={() => indexed_robots[i].toggle()} class="middle-robot">
            <RobohashAnimatedSvg width={200} height={200} index={i} startOnLoad bind:this={indexed_robots[i]} />
        </div>
    {/each}
</div>
<div style="float:right">
    {#each Array(100) as _, i}
        <div on:click={() => small_robots[i].toggle()} class="small-robot">
            <RobohashAnimatedSvg width={100} height={100} value={i.toString()} bind:this={small_robots[i]}/>
        </div>
    {/each}
 </div>

 <style>
    .middle-robot {
        float: left
    }
    .small-robot {
        float: left
    }
 </style>

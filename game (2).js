/* =========================
   Level 3: Balance Scene with torque info and forces above weights
   ========================= */
class BalanceScene extends Phaser.Scene {
    constructor(){ super({key:'BalanceScene'}); }

    create(){
        const cx = this.cameras.main.centerX;
        this.pivotY = 300;

        // Description text
        this.add.text(cx, 40, 'Balance the plank! Place weights to make sum of torques ≈ 0. Torque=rXf', 
            { fontSize:'18px', color:'#dff7fb' }).setOrigin(0.5);

        this.torqueHint = this.add.text(cx, 70, '', { fontSize:'16px', color:'#ffd166' }).setOrigin(0.5);

        // Beam and pivot
        this.beam = this.add.rectangle(cx,this.pivotY,700,14,0x0a6e7c).setOrigin(0.5);
        this.add.circle(cx,this.pivotY,10,0x0b3b41);

        // Weights
        this.weights = [];
        const values = [2,3,5,4]; // kg
        const startX = 110;
        const startY = this.pivotY - 10;
        const g = 10; // gravity

        for(let i=0;i<values.length;i++){
            const w = this.add.circle(startX, startY + i*80, 24, 0xffa07a).setInteractive({draggable:true});
            w.weightValue = values[i];

            // Label below weight
            w.label = this.add.text(startX,startY + i*80, `${values[i]} kg`, {fontSize:'14px', color:'#071422'}).setOrigin(0.5);

            // Distance from center text
            w.distText = this.add.text(startX, startY + i*80 + 48, `0 cm`, {fontSize:'14px', color:'#dff7fb'}).setOrigin(0.5);

            // Force text above weight
            w.forceText = this.add.text(startX, startY + i*80 - 32, `${(values[i]*g).toFixed(1)} N`, {fontSize:'14px', color:'#ffd166'}).setOrigin(0.5);

            this.weights.push(w);
        }

        // Drag events
        this.input.on('dragstart',(pointer,obj)=>{ obj.setScale(1.05); });
        this.input.on('drag',(pointer,obj,dragX,dragY)=>{
            obj.x = dragX; obj.y = dragY;
            obj.label.x = dragX; obj.label.y = dragY;
            obj.distText.x = dragX; obj.distText.y = dragY + 48;
            obj.forceText.x = dragX; obj.forceText.y = dragY - 32;
            this.updateDistance(obj);
            this.updateTorqueHint();
        });
        this.input.on('dragend',()=>{
            sfx.beep(720,0.06);
            this.checkBalance();
        });

        // Result text
        this.result = this.add.text(cx,520,'',{fontSize:'18px', color:'#dff7fb'}).setOrigin(0.5);

        // Reset button
        this.add.text(WIDTH-140,28,'Reset',{fontSize:'16px',color:'#071422',backgroundColor:'#8bd3e6',padding:{x:8,y:6}})
            .setInteractive({useHandCursor:true})
            .on('pointerdown',()=>this.resetWeights());

        // Back button
        this.add.text(40,28,'SHIKSHAVERSE',{fontSize:'16px',color:'#dff7fb',backgroundColor:'#5b36dfff',padding:{x:3,y:6}})
            .setInteractive({useHandCursor:true})
            .on('pointerdown',()=>this.scene.restart());
    }

    updateDistance(weight){
        const dx = weight.x - this.beam.x;
        const pixelsPerCM = 5; // 1 cm = 5 px
        const distCM = (dx/pixelsPerCM).toFixed(1);
        weight.distText.setText(`${distCM} cm`);
    }

    updateTorqueHint(){
        let torque = 0;
        const cx = this.beam.x;
        for(const w of this.weights){
            if(Math.abs(w.y - this.pivotY) < 35){ // consider only if on plank
                torque += w.weightValue * (w.x - cx);
            }
        }
        if(Math.abs(torque)<=10) this.torqueHint.setText('Plank is balanced');
        else this.torqueHint.setText(torque>0 ? 'Plank tilts RIGHT →' : 'Plank tilts LEFT ←');
    }

    checkBalance(){
        let torque = 0;
        const cx = this.beam.x;
        for(const w of this.weights){
            if(Math.abs(w.y - this.pivotY) < 35){ // only weights on plank
                torque += w.weightValue * (w.x - cx);
            }
        }
        if(Math.abs(torque) <= 10){
            this.result.setText('Balanced! 🎉');
            sfx.beep(1400,0.12);
            this.torqueHint.setText('Plank is balanced');
        } else {
            const hint = torque>0 ? 'Too much torque RIGHT — move weights left' : 'Too much torque LEFT — move weights right';
            this.result.setText(hint);
            this.torqueHint.setText(torque>0 ? 'Plank tilts RIGHT →' : 'Plank tilts LEFT ←');
            sfx.beep(240,0.06,'sine');
        }
    }

    resetWeights(){
        const startX = 110;
        const startY = this.pivotY - 10;
        for(let i=0;i<this.weights.length;i++){
            const w = this.weights[i];
            this.tweens.add({ targets:[w,w.label,w.distText,w.forceText], x:startX, y:startY+i*80, duration:500, ease:'Cubic.easeOut'});
            w.distText.setText(`0 cm`);
        }
        sfx.beep(520,0.06);
        this.result.setText('');
        this.torqueHint.setText('');
    }
}

/* -----------------------
   Simple SFX helper
----------------------- */
class SFX {
    constructor(){
        try{ this.ctx = new (window.AudioContext || window.webkitAudioContext)(); }
        catch(e){ this.ctx=null; }
    }
    beep(freq=440,time=0.08,type='sine'){
        if(!this.ctx) return;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = type; o.frequency.value = freq;
        g.gain.value = 0.0001;
        o.connect(g); g.connect(this.ctx.destination);
        const now = this.ctx.currentTime;
        g.gain.exponentialRampToValueAtTime(0.12, now+0.01);
        o.start(now);
        g.gain.exponentialRampToValueAtTime(0.0001, now+time);
        o.stop(now+time+0.02);
    }
}
const sfx = new SFX();

/* -----------------------
   Phaser Game Config
----------------------- */
const WIDTH = 1100;
const HEIGHT = 650;

const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: WIDTH,
    height: HEIGHT,
    backgroundColor: 0x071422,
    scene: [BalanceScene],
    physics: { default: 'arcade', arcade: { gravity: { y: 500 }, debug: false } },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }
};

const game = new Phaser.Game(config);

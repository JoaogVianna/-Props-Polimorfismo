import styles from './Card.module.css';

export default function Card({ titulo, subtitulo, imagem, imgPosition = 'center', onAcao }) {

  const imgStyle = {
    objectFit: 'cover',
    objectPosition: imgPosition,
    width: '100%',
    height: '100%',
  };

  return (
    <div className={styles.card}>
    
      <h3 className={styles.titulo}>{titulo}</h3>

  
      <p className={styles.subtitulo}>{subtitulo}</p>

      <div className={styles.imgWrap}>
        <img src={imagem} alt={titulo} style={imgStyle} className={styles.imagem} />
      </div>

      <button className={styles.botao} onClick={onAcao}>
        Ação
      </button>
    </div>
  );
}
